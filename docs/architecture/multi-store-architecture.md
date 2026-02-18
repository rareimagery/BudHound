# Multi-Store Architecture

BudHound serves multiple independent dispensaries from a single shared platform.

## Core Principles

| Principle | Implementation |
|---|---|
| **Store Isolation** | Admins query filtered by their `store_id`; never expose cross-store data |
| **Shared Catalog** | All stores select from the same `products` master catalog |
| **Per-Store Inventory** | `store_product_stock` table tracks quantity and availability per store |
| **Single Customer Account** | One `users` account works across all stores |
| **Cross-Store Compliance** | `daily_purchase_limits` enforces CA purchase limits platform-wide |

## Store Data Model

```
stores
  └── store_hours         (7 rows per store)
  └── store_employees     (admin | budtender | driver)
  └── store_product_stock (per-store inventory)
  └── delivery_zones      (zip codes served + fees)
  └── orders              (filtered by store_id)
  └── deliveries          (filtered by store_id)
```

## Request Isolation

All Drupal API endpoints that return store-specific data (orders, inventory, staff) run through `lompoc_multistore` access control hooks. A store admin authenticated via OAuth will only see rows where `store_id` matches their assigned store.

Super-admins (platform operators) see all stores.

## Deployment Options

### Option A: Single Codebase (Recommended)
- One Drupal installation, multi-store via Commerce's built-in store system
- One PostgreSQL database
- White-label store apps configured per-store via environment variables

### Option B: Separate Deployments
- Separate Drupal + DB per store (higher isolation, higher ops cost)
- Use for stores that require strict data separation

## Adding a New Store

1. Create store in Drupal Commerce admin: `/admin/commerce/config/stores`
2. Insert into `stores` PostgreSQL table (or sync via Drupal webhook)
3. Add store hours to `store_hours`
4. Configure delivery zones in `delivery_zones`
5. Stock products in `store_product_stock`
6. Create store employee accounts and assign roles
7. Deploy white-label store app with store-specific `.env` file
