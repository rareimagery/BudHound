# BudHound — Cannabis Delivery Platform
> **Claude Code Project Context File**
> Place this file at the root of your monorepo. Claude Code reads `CLAUDE.md` automatically at the start of every session.

---

## Project Overview

**BudHound** is a multi-store cannabis delivery platform for Lompoc, CA, consisting of:

1. **PostgreSQL 16** — primary relational database
2. **Drupal Commerce** — headless CMS, e-commerce backend, and POS system
3. **Central Marketplace App** (React) — customers browse all Lompoc dispensaries
4. **Individual Store Apps** (React) — white-label apps for each dispensary
5. **POS Terminal** (React) — in-store point-of-sale system
6. **Driver App** (React/React Native) — delivery navigation and tracking
7. **Real-Time Tracking** (Node.js + Socket.io) — GPS-based delivery tracking

---

## Multi-Store Architecture

This platform serves **multiple independent cannabis dispensaries in Lompoc, CA**. Each store has:
- Separate inventory and stock levels
- Own staff (admins, budtenders, drivers)
- Unique branding (logo, colors, hours)
- Independent delivery zones and fees
- Optional white-label branded app

**Key Multi-Store Principles:**
- **Store Isolation:** Admins only see their own store's data
- **Shared Product Catalog:** All stores choose from same master catalog
- **Single Customer Account:** Customers order from any store with one login
- **Cross-Store Compliance:** Daily purchase limits enforced platform-wide
- **Central + Individual Apps:** One marketplace app + individual store apps

**Brand Identity:** BudHound (friendly hound mascot) is the marketplace brand. Individual stores maintain their own branding on their dedicated apps.

See `docs/architecture/multi-store-architecture.md` and `docs/branding/budhound-branding-guide.md` for details.

---

## Repository Structure

```
budhound-platform/
├── CLAUDE.md                          ← This file (Claude Code reads this first)
├── README.md
├── .env.example
├── docker-compose.yml
│
├── docs/                              ← Project documentation
│   ├── architecture/
│   │   ├── multi-store-architecture.md
│   │   ├── api-contracts.md
│   │   └── delivery-tracking-maps.md
│   ├── drupal/
│   │   ├── product-types.md
│   │   ├── deployment.md
│   │   └── store-configuration.md
│   ├── compliance/
│   │   ├── age-verification.md
│   │   └── purchase-limits.md
│   ├── pos/
│   │   ├── hardware-requirements.md
│   │   └── shift-procedures.md
│   └── branding/
│       └── budhound-branding-guide.md
│
├── database/
│   ├── migrations/                    ← Numbered SQL migration files
│   ├── seeds/                         ← Sample/dev data
│   └── schema.sql                     ← Full current schema snapshot
│
├── backend/                           ← Drupal Commerce (PHP)
│   ├── web/
│   │   ├── modules/custom/
│   │   │   ├── lompoc_multistore/     → Multi-store logic
│   │   │   ├── lompoc_pos/            → POS customizations
│   │   │   └── cannabis_compliance/   → Compliance enforcement
│   │   └── themes/custom/
│   ├── config/sync/                   ← Drupal config export (YAML)
│   ├── composer.json
│   └── drush/
│
├── backend-socket/                    ← Real-time tracking (Node.js)
│   ├── server.js                      → Socket.io WebSocket server
│   ├── services/
│   │   ├── location-tracker.js
│   │   └── eta-calculator.js
│   └── package.json
│
├── frontend-central/                  ← Central Marketplace App
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── StoreDiscovery.tsx
│   │   │   ├── CrossStoreSearch.tsx
│   │   │   └── OrderTracking.tsx      → Customer delivery tracking
│   │   ├── services/
│   │   └── store/
│   └── package.json
│
├── frontend-store/                    ← White-Label Store Apps
│   ├── src/
│   │   ├── config/
│   │   │   └── store-config.ts        → Env-based configuration
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── environments/
│   │   ├── .env.green-valley
│   │   ├── .env.central-coast
│   │   └── .env.pacific-greens
│   └── package.json
│
├── frontend-pos/                      ← POS Terminal
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProductScanner.tsx
│   │   │   ├── PaymentModal.tsx
│   │   │   └── CashDrawer.tsx
│   │   ├── pages/
│   │   │   ├── ActiveSale.tsx
│   │   │   └── CloseShift.tsx
│   │   └── services/
│   │       ├── printer.ts
│   │       └── scanner.ts
│   └── package.json
│
└── frontend-driver/                   ← Driver App
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   │   └── ActiveDelivery.tsx     → Driver navigation with GPS
    │   └── services/
    │       └── location-service.ts
    └── package.json
```

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Database | PostgreSQL 16 | Hosted via Docker locally; RDS in production |
| CMS / API | Drupal 10 + Commerce 2 + POS | JSON:API for frontend, POS for in-store |
| Real-Time | Node.js + Socket.io + Redis | WebSocket server for GPS tracking |
| Frontend Apps | React 18 + Vite + TypeScript | 4 separate apps (central, store, POS, driver) |
| Mobile | React Native (driver app) | GPS tracking, background location |
| Maps | Google Maps API | Real-time routing, ETAs, tracking |
| Auth | Drupal Simple OAuth | JWT tokens issued to React apps |
| Styling | Tailwind CSS | Shared design system across apps |
| State | Zustand | Lightweight, works across all apps |
| Payments | Stripe Terminal (POS) + CanPay | Cannabis-friendly processors |
| Hosting | Docker (dev), AWS (prod) | Separate deployments per app |

---

## Database Schema (Core Tables)

Claude Code should reference this section when writing migrations or queries.

```sql
-- Stores (Dispensaries)
CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  primary_color VARCHAR(7),              -- Hex color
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

-- Store Hours
CREATE TABLE store_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL,          -- 0=Sunday, 6=Saturday
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  is_closed BOOLEAN DEFAULT FALSE,
  UNIQUE(store_id, day_of_week)
);

-- Store Employees (link users to stores with roles)
CREATE TABLE store_employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,             -- 'admin' | 'budtender' | 'driver'
  hired_date TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(store_id, user_id)
);

-- Users / Customers
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  age_verified BOOLEAN DEFAULT FALSE,
  id_verification_status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Addresses
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(50) NOT NULL,
  zip VARCHAR(20) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  delivery_zone_id UUID,
  is_default BOOLEAN DEFAULT FALSE
);

-- Products (synced from Drupal Commerce)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drupal_product_id VARCHAR(100) UNIQUE,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(100),
  thc_percentage DECIMAL(5,2),
  cbd_percentage DECIMAL(5,2),
  price_cents INTEGER NOT NULL,
  image_url TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Store Product Stock (per-store inventory)
CREATE TABLE store_product_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  variation_id UUID,
  quantity INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(store_id, product_id, variation_id)
);

-- Delivery Zones
CREATE TABLE delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  name VARCHAR(100),
  zip_codes TEXT[],
  delivery_fee_cents INTEGER DEFAULT 0,
  min_order_cents INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id),
  user_id UUID REFERENCES users(id),
  address_id UUID REFERENCES addresses(id),
  
  status VARCHAR(50) DEFAULT 'pending',
  -- Status: pending → confirmed → preparing → out_for_delivery → delivered | cancelled
  
  order_type VARCHAR(50) DEFAULT 'online', -- 'online' | 'pos' | 'pickup'
  
  subtotal_cents INTEGER NOT NULL,
  delivery_fee_cents INTEGER NOT NULL,
  tax_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  
  drupal_order_id VARCHAR(100),
  driver_id UUID REFERENCES users(id),
  
  notes TEXT,
  placed_at TIMESTAMPTZ DEFAULT NOW(),
  delivered_at TIMESTAMPTZ
);

-- Order Items
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  line_total_cents INTEGER NOT NULL
);

-- Deliveries (real-time tracking data)
CREATE TABLE deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) UNIQUE,
  driver_id UUID REFERENCES users(id),
  store_id UUID REFERENCES stores(id),
  
  -- Addresses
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
  
  -- ETA (updated dynamically)
  estimated_arrival_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Real-Time Driver Locations (ephemeral, only active deliveries)
CREATE TABLE driver_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES users(id),
  delivery_id UUID REFERENCES deliveries(id),
  
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  accuracy_meters DECIMAL(6, 2),
  
  heading DECIMAL(5, 2),                 -- Compass direction (0-360)
  speed_mph DECIMAL(5, 2),
  
  battery_level INTEGER,
  is_moving BOOLEAN DEFAULT TRUE,
  
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  
  INDEX idx_driver_delivery (driver_id, delivery_id),
  INDEX idx_timestamp (timestamp)
);

-- Location History (for compliance and analytics)
CREATE TABLE location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id UUID REFERENCES deliveries(id),
  driver_id UUID REFERENCES users(id),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Age / ID Verifications
CREATE TABLE id_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  document_type VARCHAR(50),
  document_url TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  reviewed_at TIMESTAMPTZ,
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- POS Transactions
CREATE TABLE pos_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  store_id UUID REFERENCES stores(id),
  register_id UUID,
  employee_id UUID REFERENCES users(id),
  
  payment_method VARCHAR(50),            -- cash | card | canpay
  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  
  tendered_cents INTEGER,
  change_cents INTEGER,
  
  receipt_number VARCHAR(50) UNIQUE,
  transaction_type VARCHAR(50) DEFAULT 'sale',
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Drupal Commerce Configuration

### Key Modules Required

**Core Commerce:**
- `drupal/commerce` — core commerce
- `drupal/commerce_product` — product catalog
- `drupal/commerce_order` — order management
- `drupal/commerce_payment` — payment gateway
- `drupal/commerce_store` — multi-store management (built-in)

**POS System:**
- `drupal/commerce_pos` — point-of-sale module
- `drupal/commerce_pos_receipt` — receipt generation
- `drupal/commerce_pos_reports` — sales reports
- `drupal/commerce_pos_cashier` — cash drawer management

**Inventory & Stock:**
- `drupal/commerce_stock` — real-time inventory tracking
- `drupal/commerce_shipping` — delivery zones

**Headless API:**
- `drupal/simple_oauth` — OAuth2 / JWT for React frontend
- `drupal/jsonapi_extras` — JSON:API customization
- `drupal/jsonapi_resources` — custom JSON:API routes
- `drupal/consumers` — API consumer management
- `drupal/decoupled_router` — path resolution for headless

**Multi-Store:**
- `drupal/group` (optional) — advanced permissions
- `drupal/workbench_access` — store-based content access

### Headless Setup

Drupal serves the React app via **JSON:API** (built into Drupal core since 8.7). Enable the `jsonapi` module and configure `consumers` to issue tokens.

Key endpoints the React app will consume:

```
GET  /jsonapi/commerce_product/default          # Product listing
GET  /jsonapi/commerce_product/default/{uuid}   # Single product
POST /jsonapi/commerce_order/default            # Create order
GET  /jsonapi/commerce_order/default/{uuid}     # Order status
POST /oauth/token                               # Auth token request
```

### Custom Drupal Modules

**`lompoc_multistore/`** — Multi-store management
- Store-based query filtering (admins only see their store's data)
- Store employee assignment and role management
- Store settings configuration form
- Cross-store purchase limit enforcement

**`lompoc_pos/`** — POS customizations
- Receipt templates with compliance warnings
- Stripe Terminal integration
- Cash drawer event logging
- Offline mode support

**`cannabis_compliance/`** — Compliance enforcement
- Age gate enforcement at API level
- Per-product purchase limits (legal compliance)
- Delivery zone validation before order confirmation
- METRC/seed-to-sale integration (if required)
- Order flagging for compliance logging

**`lompoc_realtime/`** — Real-time features
- WebSocket event broadcasting
- Inventory change notifications
- Order status webhooks to Socket.io server

---

## Frontend Applications Architecture

BudHound consists of **four separate React applications** sharing the same Drupal backend:

### 1. Central Marketplace App (`frontend-central/`)

**Purpose:** Public-facing marketplace where customers discover all Lompoc dispensaries

**URL:** `https://lompoc-cannabis.com` (BudHound brand)

**Key Features:**
- Multi-store product search across all dispensaries
- Side-by-side store comparison (prices, fees, hours)
- Store discovery with map view
- Unified shopping cart (single store per order)
- Single customer account works across all stores
- Real-time delivery tracking for customers

**Routes:**
```
/                    → Landing / Age Gate / Store Discovery
/stores              → All stores list/map view
/stores/:slug        → Individual store's products within marketplace
/search              → Cross-store search results
/cart                → Checkout (single store only)
/account             → Unified customer account
/orders/:id          → Real-time delivery tracking with live map
```

### 2. Individual Store Apps (`frontend-store/`)

**Purpose:** White-label branded apps for each dispensary's loyal customers

**URLs:** 
- `https://greenvalleydispensary.com` (Store #1)
- `https://centralcoastcannabis.com` (Store #2)
- Each store gets own domain with custom branding

**Key Features:**
- Store-specific branding (logo, colors, custom domain)
- Exclusive deals and promotions
- Loyalty program integration
- Pre-order for pickup
- Store blog/educational content
- SMS notifications for deals

**Implementation:**
- Same React codebase as central app
- Different environment variables per store
- Each store deploys separately with own config

### 3. POS Terminal (`frontend-pos/`)

**Purpose:** In-store point-of-sale for walk-in customers

**URL:** `https://pos.lompoc-cannabis.com` (local network only)

**Key Features:**
- Barcode scanner integration
- Customer lookup by phone/email
- Age verification (ID scanner)
- Cash/card payment processing (Stripe Terminal)
- Receipt printing (thermal printers)
- Shift management (open/close drawer)
- Offline mode for internet outages

**Routes:**
```
/login               → Employee pin/badge login
/active-sale         → Main POS interface (scanning, checkout)
/reports             → Daily/weekly sales
```

### 4. Driver App (`frontend-driver/`)

**Purpose:** Navigation and delivery management for drivers

**Platform:** React Native (iOS/Android) or React PWA

**Key Features:**
- Real-time GPS navigation with Google Maps
- Background location tracking (updates every 10-30 sec)
- One-tap status updates (Picked Up, En Route, Delivered)
- Customer contact info
- Delivery instructions
- Photo upload for proof of delivery
- Integration with Apple Maps / Google Maps

**Routes:**
```
/login               → Driver login
/deliveries          → Today's delivery list
/active              → Active delivery with navigation
/complete            → Mark delivered, photo upload
```

## Real-Time Delivery Tracking

### Architecture

**Separate Node.js Socket.io Server** (not Drupal — WebSockets aren't Drupal's strength)

**Why Separate Server:**
- Drupal is not optimized for real-time WebSocket connections
- Node.js handles thousands of concurrent connections efficiently
- Socket.io provides automatic fallback to long-polling if WebSockets unavailable

**Stack:**
- **Node.js + Socket.io** — WebSocket server
- **Redis** — Cache live driver locations (fast reads)
- **PostgreSQL** — Persistent tracking history
- **Google Maps API** — Routing, ETAs, traffic data

### Key Features

**For Customers:**
- Live map showing driver's real-time position
- Rotating car icon pointing in direction of travel
- ETA updates every location ping (every 10-30 seconds)
- Distance remaining in miles/meters
- Visual progress bar through delivery stages
- "Arriving soon" notification when driver within 500m
- One-tap to call driver

**For Drivers:**
- Turn-by-turn navigation with Google Maps integration
- Background GPS tracking (even when app closed)
- One-tap status updates (Picked Up → En Route → Delivered)
- Customer contact and delivery instructions
- Photo upload for proof of delivery

**Location Tracking:**
- Driver app sends GPS coordinates every 10-30 seconds
- Only tracks during active deliveries (privacy)
- Background location continues if app minimized
- Offline mode: queues updates, syncs when reconnected
- Historical location data stored for 90 days (compliance)

**ETA Calculation:**
- Real-time traffic data via Google Directions API
- Recalculated every location update
- Accuracy improves as driver gets closer
- Logs predicted vs actual for ML improvements

### WebSocket Events

```javascript
// Driver → Server
socket.emit('driver:location', { lat, lng, heading, speed })
socket.emit('driver:status', { delivery_id, status: 'en_route' })

// Server → Customer
socket.on('driver:position', { lat, lng, eta, distance_remaining })
socket.on('delivery:arriving', { message, distance_meters })
socket.on('delivery:status', { status, timestamp })
```

### Cost Estimates

**Google Maps API:**
- Small operation: ~$50-200/month
- 100+ deliveries/day: ~$500-1000/month

**Mapbox (Alternative):**
- Free up to 50,000 map loads/month
- $5 per 1,000 after that
- Better for high-volume operations

See `docs/architecture/delivery-tracking-maps.md` for complete implementation details.

---

```typescript
// frontend/src/services/api.ts
const BASE_URL = import.meta.env.VITE_API_URL; // e.g., https://api.yourdomain.com

export async function getProducts(filters?: ProductFilters) { ... }
export async function getProduct(id: string) { ... }
export async function createOrder(payload: OrderPayload) { ... }
export async function getOrderStatus(id: string) { ... }
```

### Age Gate

The app must not render product content until the user confirms they are 21+. Store confirmation in `sessionStorage` (not `localStorage` — resets on browser close). This must also be enforced server-side via Drupal.

### Compliance Notes for Frontend

- Do not store THC/CBD quantities in plain view on the public listing page (jurisdiction-dependent)
- Show ID verification status prominently in account dashboard
- Display legal disclaimers on product pages

---

## Compliance & Legal Checklist

Claude Code should not implement features that bypass these requirements.

- [ ] Age verification (21+) enforced at login and order placement
- [ ] Government ID upload and manual review workflow
- [ ] Purchase limits per transaction enforced at backend
- [ ] Delivery zone restrictions (only serve licensed areas)
- [ ] Order records retained per state regulations (typically 3–7 years)
- [ ] No interstate sales — delivery address must match licensed state
- [ ] METRC / seed-to-sale integration (if required by state)
- [ ] Payment processing: many processors decline cannabis merchants — use a cannabis-friendly gateway (e.g., Hypur, CanPay, Merrco)

---

## Environment Variables

```bash
# .env.example

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/budhound_db

# Redis (for real-time tracking cache)
REDIS_URL=redis://localhost:6379

# Drupal
DRUPAL_BASE_URL=http://localhost:8080
DRUPAL_CLIENT_ID=your_oauth_client_id
DRUPAL_CLIENT_SECRET=your_oauth_client_secret

# Socket.io Server (Real-Time Tracking)
SOCKET_URL=http://localhost:3001
SOCKET_PORT=3001

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_key
GOOGLE_MAPS_DIRECTIONS_API_KEY=your_directions_key

# React Apps (prefix VITE_ for Vite to expose to browser)
VITE_API_URL=http://localhost:8080
VITE_SOCKET_URL=http://localhost:3001
VITE_GOOGLE_MAPS_KEY=your_key_here

# Store App Specific (per deployment)
VITE_STORE_ID=green-valley
VITE_STORE_NAME="Green Valley Dispensary"
VITE_PRIMARY_COLOR=#2D5F3F
VITE_DOMAIN=greenvalleydispensary.com

# Payment Gateways
STRIPE_SECRET_KEY=sk_test_...
STRIPE_TERMINAL_LOCATION_ID=tml_...
CANPAY_API_KEY=your_canpay_key

# Security
JWT_SECRET=your_jwt_secret
ENCRYPTION_KEY=your_encryption_key_for_id_documents

# AWS (Production)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=budhound-assets
AWS_REGION=us-west-2
```

---

## Development Workflow

### Starting Local Environment

```bash
# Start all services
docker-compose up -d

# Run database migrations
psql $DATABASE_URL -f database/schema.sql

# Install Drupal dependencies
cd backend && composer install

# Install Drupal with default theme for testing
cd backend && drush site:install standard --existing-config --account-name=admin --account-pass=admin --site-name="BudHound Platform"

# Install default admin theme (Claro) and frontend theme (Olivero)
drush theme:enable claro -y
drush config:set system.theme admin claro -y
drush theme:enable olivero -y
drush config:set system.theme default olivero -y

# Clear cache
drush cr

# Start React dev server (central marketplace)
cd frontend-central && npm install && npm run dev

# Start POS terminal (separate terminal)
cd frontend-pos && npm install && npm run dev

# Start Socket.io server for real-time tracking (separate terminal)
cd backend-socket && npm install && npm start
```

### Alternative: Quick Drupal UI Setup

If you want to use the Drupal UI for initial testing:

```bash
# After composer install, visit http://localhost:8080/install.php
# Choose "Standard" installation profile
# This will install with Olivero (frontend) and Claro (admin) themes by default

# Or use Drush without existing config:
drush site:install standard \
  --db-url=postgresql://user:password@localhost:5432/budhound_db \
  --site-name="BudHound Platform" \
  --account-name=admin \
  --account-pass=admin \
  --yes

# Then enable required modules
drush en commerce commerce_product commerce_order commerce_cart -y
drush en commerce_checkout commerce_payment -y
drush en simple_oauth jsonapi_extras -y
drush en cannabis_id_verification -y
drush cr
```

### Testing the Drupal UI

**Admin Dashboard:** http://localhost:8080/admin
- Username: `admin`
- Password: `admin` (or whatever you set)

**Default Theme (Olivero):**
- Modern, accessible Drupal theme
- Good for initial testing and development
- Mobile-responsive out of the box

**Admin Theme (Claro):**
- Clean, modern admin interface
- Better than older "Seven" theme
- Optimized for content management

**Available for Testing:**
- Commerce product catalog: `/admin/commerce/products`
- Store management: `/admin/commerce/config/stores`
- Order management: `/admin/commerce/orders`
- ID verification queue: `/admin/cannabis/id-verification/queue`
- Module settings: `/admin/config/cannabis/id-verification`

### Docker Compose Services

```yaml
# docker-compose.yml (summary)
services:
  postgres:
    image: postgres:16
    ports: ["5432:5432"]
    environment:
      POSTGRES_DB: budhound_db
      POSTGRES_USER: budhound
      POSTGRES_PASSWORD: password
  
  redis:
    image: redis:7
    ports: ["6379:6379"]
  
  drupal:
    build: ./backend
    ports: ["8080:80"]
    depends_on: [postgres, redis]
    volumes:
      - ./backend:/var/www/html
  
  socket-server:
    build: ./backend-socket
    ports: ["3001:3001"]
    depends_on: [postgres, redis]
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - GOOGLE_MAPS_API_KEY=${GOOGLE_MAPS_API_KEY}
  
  frontend-central:
    build: ./frontend-central
    ports: ["3000:3000"]
    depends_on: [drupal, socket-server]
    environment:
      - VITE_API_URL=http://localhost:8080
      - VITE_SOCKET_URL=http://localhost:3001
  
  frontend-pos:
    build: ./frontend-pos
    ports: ["3002:3000"]
    depends_on: [drupal]
    environment:
      - VITE_API_URL=http://localhost:8080
```

---

## Drupal Themes

### Default Themes for Testing

**Frontend Theme: Olivero (Default)**
- Modern, accessible Drupal 10+ default theme
- Mobile-first, responsive design
- Good for initial testing and prototyping
- Path: `core/themes/olivero`

**Admin Theme: Claro (Default)**
- Clean, modern admin interface
- Optimized for content editing
- Better UX than older admin themes
- Path: `core/themes/claro`

### Custom Theming (Future)

For production, you may want a custom theme for the Drupal backend/admin:

```bash
# Generate custom theme (when ready)
drush generate theme

# Or use a starter theme
composer require drupal/bootstrap_barrio
drush theme:enable bootstrap_barrio -y
drush config:set system.theme default bootstrap_barrio -y
```

**Note:** The React apps (central marketplace, store apps, POS, driver app) handle all customer-facing UI. Drupal themes are primarily for:
- Store admin dashboards
- ID verification review queues
- Product/inventory management
- Order management

### Testing Drupal UI

After installation, test the Drupal interface:

**Admin Dashboard:** http://localhost:8080/admin
- Username: `admin`
- Password: `admin` (or whatever you set during install)

**Key Admin Pages:**
- Commerce products: `/admin/commerce/products`
- Store management: `/admin/commerce/config/stores`
- Order management: `/admin/commerce/orders`
- ID verification queue: `/admin/cannabis/id-verification/queue`
- Module settings: `/admin/config/cannabis/id-verification`

**Sample Test Data:**

```bash
# Create test products
drush php-eval "
  \$product = \Drupal\commerce_product\Entity\Product::create([
    'type' => 'flower',
    'title' => 'Blue Dream',
    'stores' => [1], // Store ID
  ]);
  \$product->save();
  echo 'Test product created: ' . \$product->id();
"

# Create test store
drush php-eval "
  \$store = \Drupal\commerce_store\Entity\Store::create([
    'type' => 'dispensary',
    'name' => 'Green Valley Dispensary',
    'mail' => 'info@greenvalley.com',
    'address' => [
      'country_code' => 'US',
      'address_line1' => '123 H Street',
      'locality' => 'Lompoc',
      'administrative_area' => 'CA',
      'postal_code' => '93436',
    ],
  ]);
  \$store->save();
  echo 'Test store created: ' . \$store->id();
"
```

---

## Claude Code Instructions

When working on this project, Claude Code should:

1. **Always check `database/migrations/`** before writing any SQL — use the latest migration as the schema source of truth.
2. **Never hardcode credentials** — use environment variables from `.env`.
3. **Follow Drupal coding standards** for any PHP work (`phpcs --standard=Drupal`).
4. **Use TypeScript** for all new React files across all apps.
5. **Run tests before committing** — test each app independently.
6. **Compliance is non-negotiable** — do not remove or bypass age-gate, purchase limit, or ID verification logic under any circumstances.
7. **Store isolation must be maintained** — admins can only see their own store's data; never expose cross-store data inappropriately.
8. **API calls from React must go through `src/services/`** — not directly in components.
9. **Database changes require a migration file** — do not alter `schema.sql` directly; add a numbered file to `database/migrations/`.
10. **Real-time features use Socket.io** — never try to implement WebSockets in Drupal; use the Node.js socket server.
11. **Location tracking respects privacy** — GPS only tracked during active deliveries; historical data deleted after 90 days.
12. **Each app has separate concerns** — don't mix POS logic into customer apps or vice versa.
13. **Multi-store support is core** — all features must work across multiple stores; test with at least 2 stores.

---

## Phased Build Plan

### Phase 1 — Foundation & Multi-Store Setup (Weeks 1-3)
- Docker environment with PostgreSQL + Redis + Drupal
- Drupal Commerce + POS modules installed
- Multi-store schema and initial migration
- Create 2-3 test stores in Lompoc
- JSON:API endpoints tested
- Central marketplace React app scaffolded

### Phase 2 — Core Commerce & Product Catalog (Weeks 4-6)
- Product types created (Flower, Edibles, Concentrates, etc.)
- Per-store inventory management
- Central app: Store discovery and comparison
- Product listing and detail pages
- Shopping cart (store-specific)
- User registration and OAuth login

### Phase 3 — Individual Store Apps (Weeks 7-9)
- White-label store app template
- Environment-based branding configuration
- Build and deploy first store app (Green Valley)
- Store-specific features (loyalty, deals, pre-order)
- Test multiple store deployments

### Phase 4 — POS System (Weeks 10-12)
- POS terminal UI with product scanner
- Barcode scanner integration
- Stripe Terminal for card payments
- Cash drawer management
- Receipt printing (thermal printers)
- Shift open/close workflows
- Offline mode with sync

### Phase 5 — Compliance & Verification (Weeks 13-15)
- Age gate (frontend + backend enforcement)
- ID verification upload and review UI
- Delivery zone validation
- Purchase limit enforcement (cross-store)
- METRC integration (if required)

### Phase 6 — Real-Time Delivery Tracking (Weeks 16-18)
- Node.js Socket.io server setup
- Driver app with GPS tracking
- Customer tracking UI with live maps
- Google Maps integration (routing, ETAs)
- Background location tracking
- Push notifications for delivery status

### Phase 7 — Payments & Checkout (Weeks 19-21)
- Full checkout flow with address selection
- Cannabis-friendly payment gateways (CanPay, Hypur)
- Order confirmation and receipts
- Email/SMS notifications

### Phase 8 — Admin Dashboards & Reporting (Weeks 22-24)
- Store admin dashboard (orders, inventory, staff)
- Platform admin dashboard (all stores)
- Driver assignment interface
- Sales reports and analytics
- Compliance reporting exports
- Performance optimization and security audit

### Phase 9 — Launch Prep (Weeks 25-26)
- Load testing with realistic traffic
- Security audit and penetration testing
- Compliance review with legal counsel
- Staff training (store admins, budtenders, drivers)
- Soft launch with first dispensary
- Onboard additional stores

---

*Last updated: February 2026*
