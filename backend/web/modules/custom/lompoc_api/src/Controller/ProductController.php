<?php

namespace Drupal\lompoc_api\Controller;

use Drupal\lompoc_api\Service\BudhoundDatabase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Serves product data with per-store stock and pricing.
 *
 * Product master data lives in Drupal Commerce (drupal_db).
 * Stock/availability per store lives in budhound_db.store_product_stock.
 */
class ProductController extends ControllerBase {

  protected BudhoundDatabase $bh;

  public function __construct(BudhoundDatabase $budhound_database) {
    $this->bh = $budhound_database;
  }

  public static function create(ContainerInterface $container) {
    return new static($container->get('lompoc_api.budhound_database'));
  }

  /**
   * GET /api/v1/stores/{slug}/products — products stocked by a specific store.
   */
  public function byStore(string $slug, Request $request): JsonResponse {
    $bhDb = $this->bh->getConnection();

    // Resolve store slug → store_id.
    $store = $bhDb->query(
      "SELECT id FROM stores WHERE slug = :slug AND is_active = TRUE",
      [':slug' => $slug]
    )->fetchAssoc();

    if (!$store) {
      return new JsonResponse(['error' => 'Store not found'], 404);
    }
    $store_id = $store['id'];

    // Get per-store stock entries.
    $stock_rows = $bhDb->query(
      "SELECT drupal_product_id, quantity, price_override_cents, is_active
       FROM store_product_stock
       WHERE store_id = :sid AND is_active = TRUE AND quantity > 0
       ORDER BY drupal_product_id",
      [':sid' => $store_id]
    )->fetchAll(\PDO::FETCH_ASSOC);

    if (empty($stock_rows)) {
      return new JsonResponse(['data' => [], 'meta' => ['total' => 0]]);
    }

    // Build a map of drupal_product_id → stock info.
    $stock_map = [];
    $product_ids = [];
    foreach ($stock_rows as $row) {
      $stock_map[$row['drupal_product_id']] = $row;
      $product_ids[] = $row['drupal_product_id'];
    }

    // Load product master data from Drupal Commerce.
    $products = $this->loadDrupalProducts($product_ids, $request);

    // Optional category filter.
    $category = $request->query->get('category');

    $data = [];
    foreach ($products as $product) {
      if ($category && ($product['category'] ?? '') !== $category) {
        continue;
      }
      $pid = $product['drupal_id'];
      $stock = $stock_map[$pid] ?? NULL;
      if ($stock) {
        $product['quantity'] = (int) $stock['quantity'];
        if ($stock['price_override_cents'] !== NULL) {
          $product['price_override_cents'] = (int) $stock['price_override_cents'];
        }
      }
      $data[] = $product;
    }

    return new JsonResponse([
      'data' => $data,
      'meta' => ['total' => count($data)],
    ]);
  }

  /**
   * GET /api/v1/products/search — search products across all stores.
   */
  public function search(Request $request): JsonResponse {
    $query = $request->query->get('q', '');
    if (strlen($query) < 2) {
      return new JsonResponse(['data' => [], 'meta' => ['total' => 0]]);
    }

    $products = $this->loadDrupalProducts([], $request, $query);

    return new JsonResponse([
      'data' => $products,
      'meta' => ['total' => count($products)],
    ]);
  }

  /**
   * Loads product entities from Drupal Commerce.
   *
   * @param array $product_ids
   *   Optional list of Drupal product IDs to filter by.
   * @param \Symfony\Component\HttpFoundation\Request $request
   *   The current request.
   * @param string|null $search
   *   Optional search term.
   *
   * @return array
   *   Formatted product arrays.
   */
  private function loadDrupalProducts(array $product_ids, Request $request, ?string $search = NULL): array {
    $storage = $this->entityTypeManager()->getStorage('commerce_product');
    $query = $storage->getQuery()->accessCheck(TRUE)->condition('status', TRUE);

    if (!empty($product_ids)) {
      $query->condition('product_id', $product_ids, 'IN');
    }

    if ($search) {
      $query->condition('title', '%' . $search . '%', 'LIKE');
    }

    $limit = (int) $request->query->get('per_page', 50);
    $page = (int) $request->query->get('page', 1);
    $query->range(($page - 1) * $limit, $limit);

    $ids = $query->execute();
    if (empty($ids)) {
      return [];
    }

    $entities = $storage->loadMultiple($ids);
    $data = [];

    foreach ($entities as $product) {
      $variations = $product->getVariations();
      $variation = reset($variations);

      $price_cents = 0;
      if ($variation && $variation->getPrice()) {
        $price_cents = (int) round((float) $variation->getPrice()->getNumber() * 100);
      }

      $data[] = [
        'id' => $product->uuid(),
        'drupal_id' => (string) $product->id(),
        'name' => $product->getTitle(),
        'sku' => $variation ? $variation->getSku() : '',
        'category' => $product->hasField('field_category') ? ($product->get('field_category')->value ?? '') : '',
        'thc_percentage' => $product->hasField('field_thc_percentage') ? $product->get('field_thc_percentage')->value : NULL,
        'cbd_percentage' => $product->hasField('field_cbd_percentage') ? $product->get('field_cbd_percentage')->value : NULL,
        'price_cents' => $price_cents,
        'image_url' => $this->getProductImage($product),
        'description' => $product->hasField('body') ? ($product->get('body')->value ?? '') : '',
        'strain_type' => $product->hasField('field_strain_type') ? $product->get('field_strain_type')->value : NULL,
        'brand' => $this->getBrandName($product),
        'weight_grams' => $product->hasField('field_weight_grams') ? $product->get('field_weight_grams')->value : NULL,
        'is_active' => (bool) $product->isPublished(),
      ];
    }

    return $data;
  }

  /**
   * Resolves the brand taxonomy term name from an entity reference field.
   */
  private function getBrandName($product): ?string {
    if (!$product->hasField('field_brand') || $product->get('field_brand')->isEmpty()) {
      return NULL;
    }
    $term = $product->get('field_brand')->entity;
    return $term ? $term->label() : NULL;
  }

  /**
   * Extracts the first image URL from a product entity.
   */
  private function getProductImage($product): ?string {
    $image_fields = ['field_image', 'field_images', 'field_product_image'];
    foreach ($image_fields as $field_name) {
      if ($product->hasField($field_name) && !$product->get($field_name)->isEmpty()) {
        $file = $product->get($field_name)->entity;
        if ($file) {
          return \Drupal::service('file_url_generator')->generateAbsoluteString($file->getFileUri());
        }
      }
    }
    return NULL;
  }

}
