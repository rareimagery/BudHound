# Drupal Commerce Product Types

## Product Types

| Type ID | Label | Description | Variation Type |
|---|---|---|---|
| `flower` | Cannabis Flower | Dried flower sold by weight (1g, 3.5g, 7g, 14g, 28g) | `flower` |
| `edibles` | Edibles | Cannabis-infused food and beverages | `edibles` |
| `concentrates` | Concentrates | Wax, shatter, live resin, rosin, budder | `concentrates` |
| `vapes` | Vapes & Cartridges | Vape carts, disposable pens, pods (0.5g, 1g) | `vapes` |
| `tinctures` | Tinctures & Oils | Sublingual tinctures and oils | `tinctures` |
| `topicals` | Topicals | Creams, balms, lotions, transdermal patches | `topicals` |
| `accessories` | Accessories | Pipes, papers, grinders, storage (no cannabis fields) | `accessories` |

## Custom Fields

### Cannabis Fields (on flower, edibles, concentrates, vapes, tinctures, topicals)

| Field | Machine Name | Type | Notes |
|---|---|---|---|
| Category | `field_category` | List (text) | flower, edibles, concentrates, vapes, tinctures, topicals, accessories |
| THC % | `field_thc_percentage` | Decimal (5,2) | 0-100, suffix `%` |
| CBD % | `field_cbd_percentage` | Decimal (5,2) | 0-100, suffix `%` |
| Strain Type | `field_strain_type` | List (text) | indica, sativa, hybrid |
| Weight (grams) | `field_weight_grams` | Decimal (7,2) | Suffix `g`, for compliance tracking |
| Brand | `field_brand` | Entity Reference → Taxonomy (`brands`) | Autocomplete with auto-create; taggable |
| Product Image | `field_product_image` | Image | Max 5 MB, 200x200 min, 2048x2048 max |

### Accessories Fields (subset)

Only `field_brand` and `field_product_image` are attached to the accessories type. No THC/CBD/strain/weight/category fields.

## Brand Taxonomy

Brands are managed as a Drupal taxonomy vocabulary (`brands`). When editing a product, the brand field uses autocomplete tagging -- typing a new brand name auto-creates the taxonomy term. This provides:

- Centralized brand management at `/admin/structure/taxonomy/manage/brands/overview`
- Consistent brand names across all products
- Future brand pages, filtering, and faceted search

## Importing Config

All product type configuration lives in `backend/config/sync/`. To import after a fresh install or to apply changes:

```bash
drush config:import -y
drush cr
```

## Creating a Product (Drush)

```bash
drush php-eval "
  \$brand = \Drupal\taxonomy\Entity\Term::create([
    'vid' => 'brands',
    'name' => 'Cookies',
  ]);
  \$brand->save();

  \$product = \Drupal\commerce_product\Entity\Product::create([
    'type' => 'flower',
    'title' => 'Blue Dream',
    'field_thc_percentage' => 21.5,
    'field_cbd_percentage' => 0.5,
    'field_strain_type' => 'hybrid',
    'field_category' => 'flower',
    'field_brand' => ['target_id' => \$brand->id()],
    'stores' => [1],
  ]);
  \$product->save();
  echo 'Created: ' . \$product->id();
"
```

## Config Files Reference

All files in `backend/config/sync/`:

### Taxonomy
- `taxonomy.vocabulary.brands.yml`

### Product Types (7)
- `commerce_product.commerce_product_type.flower.yml`
- `commerce_product.commerce_product_type.edibles.yml`
- `commerce_product.commerce_product_type.concentrates.yml`
- `commerce_product.commerce_product_type.vapes.yml`
- `commerce_product.commerce_product_type.tinctures.yml`
- `commerce_product.commerce_product_type.topicals.yml`
- `commerce_product.commerce_product_type.accessories.yml`

### Variation Types (7)
- `commerce_product.commerce_product_variation_type.flower.yml`
- `commerce_product.commerce_product_variation_type.edibles.yml`
- `commerce_product.commerce_product_variation_type.concentrates.yml`
- `commerce_product.commerce_product_variation_type.vapes.yml`
- `commerce_product.commerce_product_variation_type.tinctures.yml`
- `commerce_product.commerce_product_variation_type.topicals.yml`
- `commerce_product.commerce_product_variation_type.accessories.yml`

### Field Storages (7)
- `field.storage.commerce_product.field_category.yml`
- `field.storage.commerce_product.field_thc_percentage.yml`
- `field.storage.commerce_product.field_cbd_percentage.yml`
- `field.storage.commerce_product.field_strain_type.yml`
- `field.storage.commerce_product.field_brand.yml` (entity_reference → taxonomy `brands`)
- `field.storage.commerce_product.field_weight_grams.yml`
- `field.storage.commerce_product.field_product_image.yml`

### Field Instances (44)
Pattern: `field.field.commerce_product.{bundle}.{field_name}.yml`

- 6 cannabis types x 7 fields = 42 files
- accessories x 2 fields (brand, image) = 2 files

### Form Displays (7)
- `core.entity_form_display.commerce_product.{type}.default.yml` for each type

### View Displays (7)
- `core.entity_view_display.commerce_product.{type}.default.yml` for each type

## Drupal → API Mapping

Products are served via `ProductController.php` at:

- `GET /api/v1/stores/{slug}/products` -- products stocked by a store
- `GET /api/v1/products/search` -- cross-store search

The controller resolves `field_brand` to the taxonomy term label (brand name string) in the JSON response, so frontend consumers receive a plain `"brand": "Cookies"` string.
