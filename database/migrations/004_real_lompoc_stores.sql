-- ============================================================
-- Migration 004: Replace fictional stores with real Lompoc dispensaries
-- ============================================================
-- Removes the 3 original test stores and inserts 10 real licensed
-- cannabis dispensaries operating in Lompoc, CA.
-- Cascading deletes handle store_hours, delivery_zones, store_employees,
-- and store_product_stock rows tied to the old stores.
-- ============================================================

BEGIN;

-- ── Remove old fictional stores (CASCADE handles child rows) ──
DELETE FROM stores WHERE id IN (
  'a1b2c3d4-0000-0000-0000-000000000001',
  'a1b2c3d4-0000-0000-0000-000000000002',
  'a1b2c3d4-0000-0000-0000-000000000003'
);

-- ── Insert real Lompoc dispensaries ──────────────────────────
INSERT INTO stores (
  id, drupal_store_id, name, slug, email, phone,
  address_line1, city, state, zip, latitude, longitude,
  primary_color, secondary_color,
  delivery_fee_cents, minimum_order_cents, delivery_radius_miles,
  license_number, is_active
)
VALUES
  ('b1000000-0000-0000-0000-000000000001', '1',
   'Elevate Lompoc', 'elevate-lompoc',
   'info@elevatelompoc.com', '(805) 741-7920',
   '118 S H St', 'Lompoc', 'CA', '93436',
   34.63780, -120.45790, '#6B21A8', '#F3E8FF',
   500, 3000, 5, 'C10-0000231-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000002', '2',
   'The Greenhouse Collective', 'greenhouse-collective',
   'info@greenhousecollective.com', '(805) 819-0623',
   '126 S H St', 'Lompoc', 'CA', '93436',
   34.63760, -120.45790, '#166534', '#DCFCE7',
   500, 2500, 5, 'C10-0000272-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000003', '3',
   'Leaf Dispensary', 'leaf-dispensary',
   'info@leafdispensary.com', '(805) 743-4771',
   '423 W Ocean Ave', 'Lompoc', 'CA', '93436',
   34.63870, -120.46310, '#15803D', '#F0FDF4',
   600, 3000, 5, 'C10-0000277-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000004', '4',
   'One Plant Lompoc', 'one-plant-lompoc',
   'lompoc@oneplant.life', '(805) 741-7419',
   '119 N A St', 'Lompoc', 'CA', '93436',
   34.63990, -120.45430, '#0F766E', '#CCFBF1',
   500, 2500, 6, 'C10-0000250-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000005', '5',
   'The Roots Dispensary', 'roots-dispensary',
   'info@therootsdispensary.com', '(805) 322-8032',
   '805 W Laurel Ave', 'Lompoc', 'CA', '93436',
   34.64210, -120.46650, '#92400E', '#FEF3C7',
   500, 3000, 5, 'C10-0000290-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000006', '6',
   'Cookies 805', 'cookies-805',
   'info@cookies805lompoc.com', '(805) 741-7920',
   '1017 E Ocean Ave, Unit A', 'Lompoc', 'CA', '93436',
   34.63870, -120.44580, '#1E3A5F', '#DBEAFE',
   600, 3500, 5, 'C10-0000231-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000007', '7',
   'ERBA Markets Lompoc', 'erba-markets-lompoc',
   'info@erbamarkets.com', '(805) 742-8787',
   '1101 E Ocean Ave, Suite A', 'Lompoc', 'CA', '93436',
   34.63870, -120.44390, '#7C2D12', '#FFF7ED',
   500, 3000, 6, 'C10-0000300-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000008', '8',
   'CropLand Health', 'cropland-health',
   'info@croplandhealthlompoc.com', '(805) 319-2770',
   '321 N 2nd St', 'Lompoc', 'CA', '93436',
   34.64150, -120.45690, '#4338CA', '#E0E7FF',
   700, 3000, 7, 'C10-0000132-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000009', '9',
   'Royal Healing Emporium', 'royal-healing-emporium',
   'info@royalhealingemporium.org', '(805) 743-4848',
   '721 W Central Ave, Suite D', 'Lompoc', 'CA', '93436',
   34.63540, -120.46530, '#9F1239', '#FFE4E6',
   500, 2500, 5, 'C10-0000208-LIC', TRUE),

  ('b1000000-0000-0000-0000-000000000010', '10',
   'Green Dragon Lompoc', 'green-dragon-lompoc',
   'info@greendragoncoop.com', '(805) 430-4030',
   '1024 N H St', 'Lompoc', 'CA', '93436',
   34.64650, -120.45790, '#064E3B', '#D1FAE5',
   600, 3000, 5, 'C10-0000310-LIC', FALSE)
ON CONFLICT (slug) DO NOTHING;


-- ── Store Hours ──────────────────────────────────────────────
DO $$
DECLARE
  stores_hours RECORD;
  d INT;
BEGIN
  FOR stores_hours IN
    SELECT * FROM (VALUES
      ('b1000000-0000-0000-0000-000000000001'::UUID, '07:00'::TIME, '21:45'::TIME),
      ('b1000000-0000-0000-0000-000000000002'::UUID, '10:00'::TIME, '22:00'::TIME),
      ('b1000000-0000-0000-0000-000000000003'::UUID, '07:00'::TIME, '20:00'::TIME),
      ('b1000000-0000-0000-0000-000000000004'::UUID, '08:00'::TIME, '22:00'::TIME),
      ('b1000000-0000-0000-0000-000000000005'::UUID, '09:00'::TIME, '21:00'::TIME),
      ('b1000000-0000-0000-0000-000000000006'::UUID, '07:30'::TIME, '22:00'::TIME),
      ('b1000000-0000-0000-0000-000000000007'::UUID, '08:00'::TIME, '22:00'::TIME),
      ('b1000000-0000-0000-0000-000000000008'::UUID, '10:00'::TIME, '20:00'::TIME),
      ('b1000000-0000-0000-0000-000000000009'::UUID, '07:00'::TIME, '22:00'::TIME),
      ('b1000000-0000-0000-0000-000000000010'::UUID, '09:00'::TIME, '21:00'::TIME)
    ) AS t(store_id, open_t, close_t)
  LOOP
    FOR d IN 0..6 LOOP
      INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
      VALUES (stores_hours.store_id, d, stores_hours.open_t, stores_hours.close_t)
      ON CONFLICT (store_id, day_of_week) DO UPDATE
        SET open_time = EXCLUDED.open_time, close_time = EXCLUDED.close_time;
    END LOOP;
  END LOOP;
END $$;


-- ── Delivery Zones ──────────────────────────────────────────
INSERT INTO delivery_zones (store_id, name, zip_codes, delivery_fee_cents, min_order_cents)
VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Elevate - Lompoc',
   ARRAY['93436','93437','93438'], 500, 3000),
  ('b1000000-0000-0000-0000-000000000002', 'Greenhouse - Lompoc',
   ARRAY['93436','93437','93438'], 500, 2500),
  ('b1000000-0000-0000-0000-000000000003', 'Leaf - Lompoc',
   ARRAY['93436','93437','93438'], 600, 3000),
  ('b1000000-0000-0000-0000-000000000004', 'One Plant - Lompoc + Vandenberg',
   ARRAY['93436','93437','93438','93439'], 500, 2500),
  ('b1000000-0000-0000-0000-000000000005', 'Roots - Lompoc',
   ARRAY['93436','93437','93438'], 500, 3000),
  ('b1000000-0000-0000-0000-000000000006', 'Cookies - Lompoc',
   ARRAY['93436','93437','93438'], 600, 3500),
  ('b1000000-0000-0000-0000-000000000007', 'ERBA - Lompoc + Vandenberg',
   ARRAY['93436','93437','93438','93439'], 500, 3000),
  ('b1000000-0000-0000-0000-000000000008', 'CropLand - Lompoc Extended',
   ARRAY['93436','93437','93438','93439'], 700, 3000),
  ('b1000000-0000-0000-0000-000000000009', 'Royal Healing - Lompoc',
   ARRAY['93436','93437','93438'], 500, 2500),
  ('b1000000-0000-0000-0000-000000000010', 'Green Dragon - Lompoc',
   ARRAY['93436','93437'], 600, 3000)
ON CONFLICT DO NOTHING;


-- ── Re-assign platform admin employee to first new store ─────
INSERT INTO store_employees (store_id, drupal_user_id, role)
VALUES ('b1000000-0000-0000-0000-000000000001', 1, 'admin')
ON CONFLICT (store_id, drupal_user_id) DO NOTHING;

COMMIT;
