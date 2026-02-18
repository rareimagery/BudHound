# Drupal Deployment Guide

## Local Development (Docker)

```bash
# Start all services
docker-compose up -d

# Wait for postgres to be healthy, then install Drupal
docker-compose exec drupal drush site:install standard \
  --db-url=pgsql://budhound:password@postgres:5432/budhound_db \
  --site-name="BudHound Platform" \
  --account-name=admin \
  --account-pass=admin \
  --yes

# Enable required modules
docker-compose exec drupal drush en \
  commerce commerce_product commerce_order commerce_cart \
  commerce_checkout commerce_payment commerce_store \
  simple_oauth jsonapi_extras consumers decoupled_router \
  lompoc_multistore lompoc_pos cannabis_compliance lompoc_realtime \
  -y

# Set themes
docker-compose exec drupal drush theme:enable claro olivero -y
docker-compose exec drupal drush config:set system.theme admin claro -y
docker-compose exec drupal drush config:set system.theme default olivero -y

# Clear cache
docker-compose exec drupal drush cr
```

## Admin Access

- URL: http://localhost:8080/admin
- Username: `admin`
- Password: `admin`

## Module Enablement Order

Enable in this order to avoid dependency errors:

1. `commerce` (core)
2. `commerce_product`, `commerce_order`, `commerce_store`, `commerce_cart`
3. `commerce_checkout`, `commerce_payment`, `commerce_shipping`
4. `simple_oauth`, `consumers`, `jsonapi_extras`
5. `lompoc_multistore`, `cannabis_compliance`, `lompoc_pos`, `lompoc_realtime`

## Production (AWS)

- PHP: AWS Elastic Beanstalk (PHP 8.2 platform)
- Database: AWS RDS PostgreSQL 16
- Files: AWS S3 (via `s3fs` Drupal module)
- Cache: AWS ElastiCache Redis
- CDN: AWS CloudFront for static files

### Key Production Settings

```php
// settings.php production overrides
$settings['trusted_host_patterns'] = ['^api\.budhound\.com$'];
$config['system.performance']['css']['preprocess'] = TRUE;
$config['system.performance']['js']['preprocess'] = TRUE;
```

## Config Export / Import

```bash
# Export config after admin changes
drush config:export -y

# Import config on new environment
drush config:import -y
```
