-- ============================================================
-- BudHound — Real Lompoc Dispensary Seed Data (budhound_db)
-- 12 Licensed Cannabis Dispensaries in Lompoc, CA
-- NOTE: Products, orders, and users are managed by Drupal Commerce (drupal_db).
-- Last verified: February 2026
-- ============================================================

-- ── Stores ───────────────────────────────────────────────────
INSERT INTO stores (
  id, drupal_store_id, name, slug, email, phone,
  address_line1, city, state, zip, latitude, longitude,
  primary_color, secondary_color,
  delivery_fee_cents, minimum_order_cents, delivery_radius_miles,
  license_number, is_active
)
VALUES
  -- 1. Elevate Lompoc
  (
    'b1000000-0000-0000-0000-000000000001',
    '1',
    'Elevate Lompoc',
    'elevate-lompoc',
    'info@elevatelompoc.com',
    '(805) 819-0077',
    '118 S H St',
    'Lompoc', 'CA', '93436',
    34.63780, -120.45790,
    '#6B21A8', '#F3E8FF',
    500, 3000, 5,
    'C10-0000231-LIC',
    TRUE
  ),
  -- 2. The Greenhouse Collective
  (
    'b1000000-0000-0000-0000-000000000002',
    '2',
    'The Greenhouse Collective',
    'greenhouse-collective',
    'info@greenhousecollective.com',
    '(805) 819-0623',
    '126 S H St',
    'Lompoc', 'CA', '93436',
    34.63760, -120.45790,
    '#166534', '#DCFCE7',
    500, 2500, 5,
    'C10-0000272-LIC',
    TRUE
  ),
  -- 3. Leaf Dispensary
  (
    'b1000000-0000-0000-0000-000000000003',
    '3',
    'Leaf Dispensary',
    'leaf-dispensary',
    'info@leaflompoc.com',
    '(805) 743-4771',
    '423 W Ocean Ave',
    'Lompoc', 'CA', '93436',
    34.63870, -120.46310,
    '#15803D', '#F0FDF4',
    600, 3000, 5,
    'C10-0000277-LIC',
    TRUE
  ),
  -- 4. One Plant Lompoc
  (
    'b1000000-0000-0000-0000-000000000004',
    '4',
    'One Plant Lompoc',
    'one-plant-lompoc',
    'lompoc@oneplant.life',
    '(805) 741-7419',
    '119 N A St',
    'Lompoc', 'CA', '93436',
    34.63990, -120.45430,
    '#0F766E', '#CCFBF1',
    500, 2500, 6,
    'C10-0000250-LIC',
    TRUE
  ),
  -- 5. The Roots Dispensary
  (
    'b1000000-0000-0000-0000-000000000005',
    '5',
    'The Roots Dispensary',
    'roots-dispensary',
    'info@therootsdispensary.com',
    '(805) 322-8032',
    '805 W Laurel Ave',
    'Lompoc', 'CA', '93436',
    34.64210, -120.46650,
    '#92400E', '#FEF3C7',
    500, 3000, 5,
    'C10-0000290-LIC',
    TRUE
  ),
  -- 6. Cookies 805 (also known as Ocean Hye Club)
  (
    'b1000000-0000-0000-0000-000000000006',
    '6',
    'Cookies 805',
    'cookies-805',
    'info@cookies805lompoc.com',
    '(805) 741-7920',
    '1017 E Ocean Ave, Unit A',
    'Lompoc', 'CA', '93436',
    34.63870, -120.44580,
    '#1E3A5F', '#DBEAFE',
    600, 3500, 5,
    'C10-0000231-LIC',
    TRUE
  ),
  -- 7. Seaweed On Ocean (formerly ERBA Markets Lompoc / Oceans Lompoc)
  (
    'b1000000-0000-0000-0000-000000000007',
    '7',
    'Seaweed On Ocean',
    'seaweed-on-ocean',
    'info@seaweedonocean.com',
    '(805) 742-8787',
    '1101 E Ocean Ave, Suite A',
    'Lompoc', 'CA', '93436',
    34.63870, -120.44390,
    '#7C2D12', '#FFF7ED',
    500, 3000, 6,
    'C10-0000374-LIC',
    TRUE
  ),
  -- 8. CropLand Health
  (
    'b1000000-0000-0000-0000-000000000008',
    '8',
    'CropLand Health',
    'cropland-health',
    'info@croplandhealthlompoc.com',
    '(805) 319-2770',
    '321 N 2nd St',
    'Lompoc', 'CA', '93436',
    34.64150, -120.45690,
    '#4338CA', '#E0E7FF',
    700, 3000, 7,
    'C10-0000132-LIC',
    TRUE
  ),
  -- 9. Royal Healing Emporium
  (
    'b1000000-0000-0000-0000-000000000009',
    '9',
    'Royal Healing Emporium',
    'royal-healing-emporium',
    'info@royalhealingemporium.org',
    '(805) 743-4848',
    '721 W Central Ave, Suite D',
    'Lompoc', 'CA', '93436',
    34.63540, -120.46530,
    '#9F1239', '#FFE4E6',
    500, 2500, 5,
    'C10-0000208-LIC',
    TRUE
  ),
  -- 10. Green Dragon Lompoc (closed — license C10-0000316-LIC surrendered June 2025)
  (
    'b1000000-0000-0000-0000-000000000010',
    '10',
    'Green Dragon Lompoc',
    'green-dragon-lompoc',
    'info@greendragoncoop.com',
    '(805) 430-4030',
    '1024 N H St',
    'Lompoc', 'CA', '93436',
    34.64650, -120.45790,
    '#064E3B', '#D1FAE5',
    600, 3000, 5,
    'C10-0000316-LIC',
    FALSE
  ),
  -- 11. Perfect Union Lompoc (active license C10-0001637-LIC)
  (
    'b1000000-0000-0000-0000-000000000011',
    '11',
    'Perfect Union Lompoc',
    'perfect-union-lompoc',
    'info@perfect-union.com',
    '(805) 741-4212',
    '124 S J St',
    'Lompoc', 'CA', '93436',
    34.63730, -120.45600,
    '#FF6B00', '#FFF3E0',
    500, 3000, 5,
    'C10-0001637-LIC',
    TRUE
  ),
  -- 12. Lompoc Greens (closed — license C10-0000822-LIC surrendered)
  (
    'b1000000-0000-0000-0000-000000000012',
    '12',
    'Lompoc Greens',
    'lompoc-greens',
    'info@lompocgreens.com',
    '(805) 819-0124',
    '1501 W Ocean Way',
    'Lompoc', 'CA', '93436',
    34.63890, -120.47480,
    '#2E7D32', '#E8F5E9',
    500, 2500, 5,
    'C10-0000822-LIC',
    FALSE
  )
ON CONFLICT (slug) DO NOTHING;


-- ── Store Hours ──────────────────────────────────────────────
-- Per-store hours based on publicly listed schedules (verified Feb 2026).
-- day_of_week: 0=Sunday, 1=Monday ... 6=Saturday

DO $$
DECLARE
  s_elevate        UUID := 'b1000000-0000-0000-0000-000000000001';
  s_greenhouse     UUID := 'b1000000-0000-0000-0000-000000000002';
  s_leaf           UUID := 'b1000000-0000-0000-0000-000000000003';
  s_oneplant       UUID := 'b1000000-0000-0000-0000-000000000004';
  s_roots          UUID := 'b1000000-0000-0000-0000-000000000005';
  s_cookies        UUID := 'b1000000-0000-0000-0000-000000000006';
  s_seaweed        UUID := 'b1000000-0000-0000-0000-000000000007';
  s_cropland       UUID := 'b1000000-0000-0000-0000-000000000008';
  s_royal          UUID := 'b1000000-0000-0000-0000-000000000009';
  s_greendragon    UUID := 'b1000000-0000-0000-0000-000000000010';
  s_perfectunion   UUID := 'b1000000-0000-0000-0000-000000000011';
  s_lompocgreens   UUID := 'b1000000-0000-0000-0000-000000000012';
  d INT;
BEGIN
  -- 1. Elevate Lompoc: 7:00 AM - 9:45 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_elevate, d, '07:00', '21:45') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 2. The Greenhouse Collective: 10:00 AM - 10:00 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_greenhouse, d, '10:00', '22:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 3. Leaf Dispensary: Mon-Sat 9:00 AM - 8:00 PM, Sun 10:00 AM - 8:00 PM
  FOR d IN 1..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_leaf, d, '09:00', '20:00') ON CONFLICT DO NOTHING;
  END LOOP;
  INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
  VALUES (s_leaf, 0, '10:00', '20:00') ON CONFLICT DO NOTHING;

  -- 4. One Plant Lompoc: 8:00 AM - 10:00 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_oneplant, d, '08:00', '22:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 5. The Roots Dispensary: Mon-Sat 9:00 AM - 9:00 PM, Sun 9:00 AM - 6:00 PM
  FOR d IN 1..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_roots, d, '09:00', '21:00') ON CONFLICT DO NOTHING;
  END LOOP;
  INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
  VALUES (s_roots, 0, '09:00', '18:00') ON CONFLICT DO NOTHING;

  -- 6. Cookies 805: 7:00 AM - 10:00 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_cookies, d, '07:00', '22:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 7. Seaweed On Ocean: 8:00 AM - 10:00 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_seaweed, d, '08:00', '22:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 8. CropLand Health: 10:00 AM - 8:00 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_cropland, d, '10:00', '20:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 9. Royal Healing Emporium: 8:00 AM - 10:00 PM daily
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_royal, d, '08:00', '22:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 10. Green Dragon Lompoc: 9:00 AM - 9:00 PM daily (historical, now closed)
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_greendragon, d, '09:00', '21:00') ON CONFLICT DO NOTHING;
  END LOOP;

  -- 11. Perfect Union Lompoc: Mon-Sat 10:00 AM - 10:00 PM, Sun 10:00 AM - 8:00 PM
  FOR d IN 1..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_perfectunion, d, '10:00', '22:00') ON CONFLICT DO NOTHING;
  END LOOP;
  INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
  VALUES (s_perfectunion, 0, '10:00', '20:00') ON CONFLICT DO NOTHING;

  -- 12. Lompoc Greens: 9:00 AM - 9:00 PM daily (historical, license surrendered)
  FOR d IN 0..6 LOOP
    INSERT INTO store_hours (store_id, day_of_week, open_time, close_time)
    VALUES (s_lompocgreens, d, '09:00', '21:00') ON CONFLICT DO NOTHING;
  END LOOP;
END $$;


-- ── Store Employees ──────────────────────────────────────────
-- Drupal UID 1 = platform admin; assign as admin for Elevate (first store).
INSERT INTO store_employees (store_id, drupal_user_id, role)
VALUES
  ('b1000000-0000-0000-0000-000000000001', 1, 'admin')
ON CONFLICT (store_id, drupal_user_id) DO NOTHING;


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

  ('b1000000-0000-0000-0000-000000000007', 'Seaweed On Ocean - Lompoc + Vandenberg',
   ARRAY['93436','93437','93438','93439'], 500, 3000),

  ('b1000000-0000-0000-0000-000000000008', 'CropLand - Lompoc Extended',
   ARRAY['93436','93437','93438','93439'], 700, 3000),

  ('b1000000-0000-0000-0000-000000000009', 'Royal Healing - Lompoc',
   ARRAY['93436','93437','93438'], 500, 2500),

  ('b1000000-0000-0000-0000-000000000010', 'Green Dragon - Lompoc',
   ARRAY['93436','93437'], 600, 3000),

  ('b1000000-0000-0000-0000-000000000011', 'Perfect Union - Lompoc',
   ARRAY['93436','93437','93438'], 500, 3000),

  ('b1000000-0000-0000-0000-000000000012', 'Lompoc Greens - Lompoc',
   ARRAY['93436','93437','93438'], 500, 2500)
ON CONFLICT DO NOTHING;
