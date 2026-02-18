# BudHound — Cannabis Delivery Platform

A multi-store cannabis delivery platform for Lompoc, CA.

## Services

| Service | URL | Description |
|---|---|---|
| Drupal CMS/API | http://localhost:8080 | Backend + JSON:API |
| Central Marketplace | http://localhost:3000 | Customer-facing marketplace |
| Store App (Green Valley) | http://localhost:3003 | White-label store app |
| POS Terminal | http://localhost:3002 | In-store point-of-sale |
| Driver App | http://localhost:3004 | Delivery navigation |
| Socket.io Server | http://localhost:3001 | Real-time tracking |
| PostgreSQL | localhost:5432 | Database |
| Redis | localhost:6379 | Cache / sessions |

## Quick Start

```bash
# 1. Copy and configure environment
cp .env.example .env
# Edit .env with your API keys

# 2. Start all services
docker-compose up -d

# 3. Wait for postgres to be ready, then install Drupal
docker-compose exec drupal drush site:install standard \
  --db-url=pgsql://budhound:password@postgres:5432/budhound_db \
  --site-name="BudHound Platform" \
  --account-name=admin \
  --account-pass=admin \
  --yes

# 4. Enable required modules
docker-compose exec drupal drush en \
  commerce commerce_product commerce_order commerce_cart \
  commerce_checkout commerce_payment commerce_store \
  simple_oauth jsonapi_extras consumers \
  -y

# 5. Clear cache
docker-compose exec drupal drush cr
```

## Admin Access

- **URL:** http://localhost:8080/admin
- **Username:** `admin`
- **Password:** `admin`

## Architecture

See [CLAUDE.md](CLAUDE.md) for full platform documentation.

### Apps
- `frontend-central/` — Central marketplace (React + Vite + TypeScript)
- `frontend-store/` — White-label store app (React + Vite + TypeScript)
- `frontend-pos/` — POS terminal (React + Vite + TypeScript)
- `frontend-driver/` — Driver app PWA (React + Vite + TypeScript)

### Backend
- `backend/` — Drupal 10 + Commerce 2 (PHP)
- `backend-socket/` — Real-time tracking (Node.js + Socket.io)
- `database/` — PostgreSQL schema, migrations, seeds

## Development (without Docker)

```bash
# Frontend central
cd frontend-central && npm install && npm run dev

# POS terminal
cd frontend-pos && npm install && npm run dev

# Socket server
cd backend-socket && npm install && npm start

# Drupal
cd backend && composer install
```

## Environment Variables

Copy `.env.example` to `.env`. Key variables to fill in:
- `GOOGLE_MAPS_API_KEY` — for delivery routing and maps
- `STRIPE_SECRET_KEY` — for POS card payments
- `CANPAY_API_KEY` — for cannabis-friendly online payments

## Compliance Notes

- Age verification (21+) enforced at frontend AND backend
- Purchase limits enforced cross-store
- Delivery zones restrict to licensed service area
- ID verification required before first order
- Order records retained per CA regulations (7 years)
