# Store Configuration Guide

## Creating a New Store in Drupal Commerce

1. Navigate to `/admin/commerce/config/stores`
2. Click **+ Add store**
3. Fill in:
   - **Name:** Green Valley Dispensary
   - **Email:** info@greenvalley.com
   - **Currency:** USD
   - **Address:** 123 H Street, Lompoc, CA 93436
   - **Billing country:** United States
4. Save

## Configuring Store Hours

Done via the `store_hours` PostgreSQL table or a custom Drupal form (Phase 2):

```sql
INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
VALUES
  ('<store-uuid>', 1, '09:00', '21:00'),  -- Monday
  ('<store-uuid>', 2, '09:00', '21:00'),  -- Tuesday
  -- ... etc
  ('<store-uuid>', 0, '10:00', '19:00');  -- Sunday
```

## Delivery Zones

Configure which zip codes each store delivers to:

```sql
INSERT INTO delivery_zones (store_id, name, zip_codes, delivery_fee_cents, min_order_cents)
VALUES (
  '<store-uuid>',
  'Lompoc Core',
  ARRAY['93436', '93437', '93438'],
  500,   -- $5.00 delivery fee
  3000   -- $30.00 minimum order
);
```

## Staff Assignment

```sql
-- Assign a user as store admin
INSERT INTO store_employees (store_id, user_id, role)
VALUES ('<store-uuid>', '<user-uuid>', 'admin');

-- Assign as budtender
INSERT INTO store_employees (store_id, user_id, role)
VALUES ('<store-uuid>', '<user-uuid>', 'budtender');

-- Assign as driver
INSERT INTO store_employees (store_id, user_id, role)
VALUES ('<store-uuid>', '<user-uuid>', 'driver');
```

## Stocking Products

```sql
-- Make a product available at a store with custom inventory
INSERT INTO store_product_stock (store_id, product_id, quantity, is_available)
VALUES ('<store-uuid>', '<product-uuid>', 50, TRUE);

-- Override price for this store only
INSERT INTO store_product_stock (store_id, product_id, quantity, price_override_cents, is_available)
VALUES ('<store-uuid>', '<product-uuid>', 50, 3999, TRUE);
```

## White-Label Store App Deployment

Each store gets its own branded React app deployment:

```bash
# Build Green Valley store app
cd frontend-store
cp environments/.env.green-valley .env
npm run build
# Deploy dist/ to greenvalleydispensary.com
```
