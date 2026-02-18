-- ============================================================
-- Migration 002: Add store_product_stock table
-- Per-store inventory — tracks which products each store stocks and at what quantity.
-- Products live in Drupal Commerce (drupal_db); this table references them by drupal_product_id.
-- ============================================================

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

CREATE INDEX IF NOT EXISTS idx_stock_store ON store_product_stock(store_id);
CREATE INDEX IF NOT EXISTS idx_stock_product ON store_product_stock(drupal_product_id);
CREATE INDEX IF NOT EXISTS idx_stock_active ON store_product_stock(store_id, is_active) WHERE is_active = TRUE;
