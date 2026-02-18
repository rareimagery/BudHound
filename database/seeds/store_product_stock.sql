-- ============================================================
-- BudHound — Sample Store Product Stock
-- Links Drupal Commerce product IDs to per-store inventory.
-- Run AFTER Drupal Commerce products are created.
--
-- Usage: After creating products in Drupal, get their IDs and update below.
-- For now, uses placeholder Drupal product IDs 1-10.
-- ============================================================

-- Elevate Lompoc — large selection, well-stocked
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000001', '1', 50, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '2', 30, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '3', 25, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '4', 40, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '5', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '6', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '7', 35, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000001', '8', 10, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- The Greenhouse Collective — mid-range selection
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000002', '1', 25, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000002', '2', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000002', '3', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000002', '5', 30, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000002', '7', 18, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000002', '9', 12, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- Leaf Dispensary — moderate stock
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000003', '1', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000003', '3', 30, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000003', '4', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000003', '6', 25, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000003', '8', 10, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- One Plant Lompoc — chain store, broad selection
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000004', '1', 45, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '2', 35, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '3', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '4', 30, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '5', 25, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '6', 40, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '7', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '8', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '9', 10, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000004', '10', 8, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- The Roots Dispensary — smaller selection
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000005', '1', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000005', '2', 10, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000005', '5', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000005', '8', 12, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- Cookies 805 — brand-focused, some price premiums
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000006', '1', 30, 4500, TRUE),
  ('b1000000-0000-0000-0000-000000000006', '2', 25, 3800, TRUE),
  ('b1000000-0000-0000-0000-000000000006', '3', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000006', '5', 35, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000006', '7', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000006', '9', 18, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- ERBA Markets Lompoc — large store, wide variety
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000007', '1', 40, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '2', 30, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '3', 25, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '4', 35, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '5', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '6', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '7', 30, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000007', '10', 12, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- CropLand Health — delivery-focused, moderate stock
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000008', '1', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000008', '4', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000008', '6', 10, 1800, TRUE),
  ('b1000000-0000-0000-0000-000000000008', '8', 25, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000008', '10', 8, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- Royal Healing Emporium — boutique selection
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000009', '1', 18, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000009', '3', 22, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000009', '5', 15, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000009', '7', 20, NULL, TRUE),
  ('b1000000-0000-0000-0000-000000000009', '9', 10, NULL, TRUE)
ON CONFLICT DO NOTHING;

-- Green Dragon Lompoc — minimal stock (currently closed)
INSERT INTO store_product_stock (store_id, drupal_product_id, quantity, price_override_cents, is_active)
VALUES
  ('b1000000-0000-0000-0000-000000000010', '1', 5, NULL, FALSE),
  ('b1000000-0000-0000-0000-000000000010', '3', 3, NULL, FALSE)
ON CONFLICT DO NOTHING;
