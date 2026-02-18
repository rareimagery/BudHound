-- ============================================================
-- Migration 005: Add missing dispensaries, rename ERBA → Seaweed On Ocean,
--                fix phone numbers and hours across all stores
-- ============================================================
-- Adds 2 new dispensaries (Perfect Union active, Lompoc Greens inactive).
-- Renames ERBA Markets Lompoc → Seaweed On Ocean (same location, rebranded).
-- Corrects phone numbers and store hours based on Feb 2026 research.
-- ============================================================

BEGIN;

-- ── 1. Add Perfect Union Lompoc (active, license C10-0001637-LIC) ──
INSERT INTO stores (
  id, drupal_store_id, name, slug, email, phone,
  address_line1, city, state, zip, latitude, longitude,
  primary_color, secondary_color,
  delivery_fee_cents, minimum_order_cents, delivery_radius_miles,
  license_number, is_active
)
VALUES (
  'b1000000-0000-0000-0000-000000000011', NULL,
  'Perfect Union Lompoc', 'perfect-union-lompoc',
  'info@perfect-union.com', '(805) 741-4212',
  '124 S J St', 'Lompoc', 'CA', '93436',
  34.63730, -120.45600,
  '#FF6B00', '#FFF3E0',
  500, 3000, 5,
  'C10-0001637-LIC', TRUE
)
ON CONFLICT (slug) DO NOTHING;

-- ── 2. Add Lompoc Greens (license surrendered — inactive) ──
INSERT INTO stores (
  id, drupal_store_id, name, slug, email, phone,
  address_line1, city, state, zip, latitude, longitude,
  primary_color, secondary_color,
  delivery_fee_cents, minimum_order_cents, delivery_radius_miles,
  license_number, is_active
)
VALUES (
  'b1000000-0000-0000-0000-000000000012', NULL,
  'Lompoc Greens', 'lompoc-greens',
  'info@lompocgreens.com', '(805) 819-0124',
  '1501 W Ocean Way', 'Lompoc', 'CA', '93436',
  34.63890, -120.47480,
  '#2E7D32', '#E8F5E9',
  500, 2500, 5,
  'C10-0000822-LIC', FALSE
)
ON CONFLICT (slug) DO NOTHING;

-- ── 3. Rename ERBA Markets → Seaweed On Ocean (same location) ──
UPDATE stores
SET name           = 'Seaweed On Ocean',
    slug           = 'seaweed-on-ocean',
    email          = 'info@seaweedonocean.com',
    phone          = '(805) 742-8787',
    license_number = 'C10-0000374-LIC',
    updated_at     = NOW()
WHERE id = 'b1000000-0000-0000-0000-000000000007';

-- ── 4. Fix Elevate Lompoc phone number ──
UPDATE stores
SET phone      = '(805) 819-0077',
    updated_at = NOW()
WHERE id = 'b1000000-0000-0000-0000-000000000001';

-- ── 5. Update Royal Healing Emporium hours (opens 8 AM, not 7 AM) ──
UPDATE store_hours
SET open_time = '08:00'
WHERE store_id = 'b1000000-0000-0000-0000-000000000009';

-- ── 6. Update Leaf Dispensary hours (Mon-Sat 9AM-8PM, Sun 10AM-8PM) ──
UPDATE store_hours
SET open_time = '09:00', close_time = '20:00'
WHERE store_id = 'b1000000-0000-0000-0000-000000000003'
  AND day_of_week BETWEEN 1 AND 6;

UPDATE store_hours
SET open_time = '10:00', close_time = '20:00'
WHERE store_id = 'b1000000-0000-0000-0000-000000000003'
  AND day_of_week = 0;

-- ── 7. Update The Roots Dispensary (Mon-Sat 9AM-9PM, Sun 9AM-6PM) ──
UPDATE store_hours
SET close_time = '18:00'
WHERE store_id = 'b1000000-0000-0000-0000-000000000005'
  AND day_of_week = 0;

-- ── 8. Update Green Dragon license number (confirmed from CA DCC) ──
UPDATE stores
SET license_number = 'C10-0000316-LIC',
    updated_at     = NOW()
WHERE id = 'b1000000-0000-0000-0000-000000000010';

-- ── 9. Store Hours for new dispensaries ──

-- Perfect Union: Mon-Sat 10AM-10PM, Sun 10AM-8PM
DO $$
DECLARE d INT;
BEGIN
  FOR d IN 1..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES ('b1000000-0000-0000-0000-000000000011', d, '10:00', '22:00')
    ON CONFLICT (store_id, day_of_week) DO UPDATE
      SET open_time = EXCLUDED.open_time, close_time = EXCLUDED.close_time;
  END LOOP;
  -- Sunday
  INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
  VALUES ('b1000000-0000-0000-0000-000000000011', 0, '10:00', '20:00')
  ON CONFLICT (store_id, day_of_week) DO UPDATE
    SET open_time = EXCLUDED.open_time, close_time = EXCLUDED.close_time;
END $$;

-- Lompoc Greens: 9AM-9PM daily (historical, license surrendered)
DO $$
DECLARE d INT;
BEGIN
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES ('b1000000-0000-0000-0000-000000000012', d, '09:00', '21:00')
    ON CONFLICT (store_id, day_of_week) DO UPDATE
      SET open_time = EXCLUDED.open_time, close_time = EXCLUDED.close_time;
  END LOOP;
END $$;

-- ── 10. Delivery Zones for new dispensaries ──
INSERT INTO delivery_zones (store_id, name, zip_codes, delivery_fee_cents, min_order_cents)
VALUES
  ('b1000000-0000-0000-0000-000000000011', 'Perfect Union - Lompoc',
   ARRAY['93436','93437','93438'], 500, 3000),
  ('b1000000-0000-0000-0000-000000000012', 'Lompoc Greens - Lompoc',
   ARRAY['93436','93437','93438'], 500, 2500)
ON CONFLICT DO NOTHING;

-- ── 11. Update ERBA delivery zone name to match new store name ──
UPDATE delivery_zones
SET name = 'Seaweed On Ocean - Lompoc + Vandenberg'
WHERE store_id = 'b1000000-0000-0000-0000-000000000007';

COMMIT;
