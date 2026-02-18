-- Creates the Drupal database alongside the custom platform database.
-- budhound_db: custom platform tables (driver tracking, compliance, etc.)
-- drupal_db:   owned by Drupal Commerce (users, products, orders, etc.)

CREATE DATABASE drupal_db;
GRANT ALL PRIVILEGES ON DATABASE drupal_db TO budhound;
