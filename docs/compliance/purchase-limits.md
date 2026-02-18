# Purchase Limits

California law limits the amount of cannabis a customer may purchase per day across all dispensaries.

## California Daily Purchase Limits (Adult Use)

| Category | Limit |
|---|---|
| Flower / Plant material | 28.5 grams |
| Concentrate | 8 grams |
| Infused products (edibles) | 8 grams THC |
| Seeds | 6 seeds |

## Cross-Store Enforcement

Limits are tracked **platform-wide** across all BudHound dispensaries.

Table: `daily_purchase_limits`

```sql
user_id       UUID
purchase_date DATE
total_thc_mg  DECIMAL   -- cumulative THC in mg
total_cannabis_grams DECIMAL -- cumulative weight in grams
order_count   INTEGER
```

On each order:
1. Sum current day's purchases for this `user_id`
2. Add items in new order
3. If any limit would be exceeded → reject order with HTTP 422

## Implementation Status

- **Phase 1-4 (current):** Limits table exists, but enforcement is stubbed (`TODO` comments in `cannabis_compliance.module`)
- **Phase 5:** Full enforcement with per-product weight/THC tracking

## Per-Product Metadata Required

To enforce limits, each product must have:
- `weight_grams` — for flower/concentrate limits
- `thc_percentage` — for calculating THC mg per serving
- `category` — to apply the correct limit

Seed data already includes these fields for all test products.

## POS Limits

POS transactions are also subject to limits.
The `lompoc_multistore` module will check limits during `hook_commerce_order_presave`.

Walk-in customer purchases logged to `daily_purchase_limits` with the `pos` order type.
