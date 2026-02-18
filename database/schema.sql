-- ============================================================
-- BudHound Platform — PostgreSQL 16 Schema (budhound_db)
-- ============================================================
-- NOTE: This schema is for the platform's CUSTOM data.
--       Drupal Commerce (drupal_db) manages: users, products, orders, payments.
--       This schema handles: stores, real-time tracking, compliance, POS metadata.
--       User IDs stored here are Drupal user UIDs (referenced without FK).
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Stores (Dispensaries) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_store_id VARCHAR(100) UNIQUE,    -- Drupal Commerce store ID
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),

  -- Address
  address_line1 VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL,
  zip VARCHAR(20) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),

  -- Branding
  logo_url TEXT,
  primary_color VARCHAR(7),
  secondary_color VARCHAR(7),

  -- Business Settings
  delivery_fee_cents INTEGER DEFAULT 500,
  minimum_order_cents INTEGER DEFAULT 3000,
  delivery_radius_miles INTEGER DEFAULT 5,
  license_number VARCHAR(100),

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Store Hours ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS store_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  -- 0=Sunday, 6=Saturday
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  is_closed BOOLEAN DEFAULT FALSE,
  UNIQUE(store_id, day_of_week)
);

-- ── Store Employees (links Drupal user UIDs to stores) ────────
-- user_id stores Drupal's user.uid (BIGINT stored as text for portability)
CREATE TABLE IF NOT EXISTS store_employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  drupal_user_id BIGINT NOT NULL,         -- Drupal user.uid
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'budtender', 'driver')),
  hired_date TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(store_id, drupal_user_id)
);

-- ── Delivery Zones ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  name VARCHAR(100),
  zip_codes TEXT[],
  delivery_fee_cents INTEGER DEFAULT 0,
  min_order_cents INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- ── Deliveries (real-time tracking data) ──────────────────────
-- order_id references Drupal Commerce order ID (no FK — different DB)
CREATE TABLE IF NOT EXISTS deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_order_id VARCHAR(100) UNIQUE,    -- Drupal order ID
  driver_drupal_uid BIGINT,               -- Drupal user.uid of the driver
  store_id UUID REFERENCES stores(id),

  -- Addresses (denormalized for tracking; source of truth in Drupal)
  pickup_address JSONB NOT NULL,
  delivery_address JSONB NOT NULL,

  -- Coordinates
  pickup_lat DECIMAL(10, 8) NOT NULL,
  pickup_lng DECIMAL(11, 8) NOT NULL,
  delivery_lat DECIMAL(10, 8) NOT NULL,
  delivery_lng DECIMAL(11, 8) NOT NULL,

  -- Route Information
  route_distance_meters INTEGER,
  route_duration_seconds INTEGER,
  route_polyline TEXT,

  -- Status
  status VARCHAR(50) DEFAULT 'pending',
  -- pending | assigned | picked_up | en_route | arriving | delivered | cancelled

  -- Timestamps
  assigned_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  started_route_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,

  -- Delivery Details
  delivery_instructions TEXT,
  delivery_photo_url TEXT,
  customer_signature TEXT,

  -- ETA (updated dynamically by socket server)
  estimated_arrival_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Real-Time Driver Locations (ephemeral) ────────────────────
CREATE TABLE IF NOT EXISTS driver_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_drupal_uid BIGINT NOT NULL,      -- Drupal user.uid of driver
  delivery_id UUID REFERENCES deliveries(id),

  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  accuracy_meters DECIMAL(6, 2),

  heading DECIMAL(5, 2),
  speed_mph DECIMAL(5, 2),

  battery_level INTEGER,
  is_moving BOOLEAN DEFAULT TRUE,

  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_driver_delivery ON driver_locations(driver_drupal_uid, delivery_id);
CREATE INDEX IF NOT EXISTS idx_driver_timestamp ON driver_locations(timestamp);

-- ── Location History (compliance / 90-day retention) ──────────
CREATE TABLE IF NOT EXISTS location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id UUID REFERENCES deliveries(id),
  driver_drupal_uid BIGINT NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_loc_history_delivery ON location_history(delivery_id);
CREATE INDEX IF NOT EXISTS idx_loc_history_timestamp ON location_history(timestamp);

-- ── Age / ID Verifications ────────────────────────────────────
-- Supplemental verification data (documents stored in S3, reviewed by staff)
CREATE TABLE IF NOT EXISTS id_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_user_id BIGINT NOT NULL,         -- Drupal user.uid of customer
  document_type VARCHAR(50),
  -- 'drivers_license' | 'state_id' | 'passport'
  document_url TEXT,
  document_back_url TEXT,
  selfie_url TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  -- 'pending' | 'approved' | 'rejected'
  reviewed_by_drupal_uid BIGINT,          -- Drupal user.uid of reviewer
  reviewed_at TIMESTAMPTZ,
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Daily Purchase Limits (cross-store compliance) ────────────
CREATE TABLE IF NOT EXISTS daily_purchase_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_user_id BIGINT NOT NULL,
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_thc_mg DECIMAL(8, 2) DEFAULT 0,
  total_cannabis_grams DECIMAL(8, 4) DEFAULT 0,
  order_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(drupal_user_id, purchase_date)
);

-- ── POS Transaction Metadata ───────────────────────────────────
-- Supplemental POS data; primary POS records live in Drupal Commerce
CREATE TABLE IF NOT EXISTS pos_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_order_id VARCHAR(100),
  store_id UUID REFERENCES stores(id),
  register_id UUID,
  employee_drupal_uid BIGINT,             -- Drupal user.uid of cashier

  payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'card', 'canpay', 'debit')),

  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,

  tendered_cents INTEGER,
  change_cents INTEGER,

  receipt_number VARCHAR(50) UNIQUE,
  transaction_type VARCHAR(50) DEFAULT 'sale',
  -- 'sale' | 'refund' | 'void'

  stripe_payment_intent_id TEXT,
  canpay_transaction_id TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Store Product Stock (per-store inventory) ────────────────
CREATE TABLE IF NOT EXISTS store_product_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  drupal_product_id VARCHAR(100) NOT NULL,
  drupal_variation_id VARCHAR(100),
  quantity INTEGER NOT NULL DEFAULT 0,
  price_override_cents INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(store_id, drupal_product_id, drupal_variation_id)
);

-- ── Customer Addresses ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_user_id BIGINT NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL,
  zip VARCHAR(20) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Indexes ────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_deliveries_driver ON deliveries(driver_drupal_uid);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_daily_limits_user ON daily_purchase_limits(drupal_user_id);
CREATE INDEX IF NOT EXISTS idx_daily_limits_date ON daily_purchase_limits(purchase_date);
CREATE INDEX IF NOT EXISTS idx_id_verif_user ON id_verifications(drupal_user_id);
CREATE INDEX IF NOT EXISTS idx_pos_store ON pos_transactions(store_id);
CREATE INDEX IF NOT EXISTS idx_stock_store ON store_product_stock(store_id);
CREATE INDEX IF NOT EXISTS idx_stock_product ON store_product_stock(drupal_product_id);
CREATE INDEX IF NOT EXISTS idx_stock_active ON store_product_stock(store_id, is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(drupal_user_id);
