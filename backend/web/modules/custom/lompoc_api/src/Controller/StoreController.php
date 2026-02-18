<?php

namespace Drupal\lompoc_api\Controller;

use Drupal\lompoc_api\Service\BudhoundDatabase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Serves store data from budhound_db for the React frontends.
 */
class StoreController extends ControllerBase {

  protected BudhoundDatabase $bh;

  public function __construct(BudhoundDatabase $budhound_database) {
    $this->bh = $budhound_database;
  }

  public static function create(ContainerInterface $container) {
    return new static($container->get('lompoc_api.budhound_database'));
  }

  /**
   * GET /api/v1/stores — list all active stores with today's hours.
   */
  public function list(Request $request): JsonResponse {
    $db = $this->bh->getConnection();

    $stores = $db->query(
      "SELECT * FROM stores WHERE is_active = TRUE ORDER BY name"
    )->fetchAll(\PDO::FETCH_ASSOC);

    $store_ids = array_column($stores, 'id');
    $hours_map = $this->loadHours($db, $store_ids);

    $data = [];
    foreach ($stores as $store) {
      $store['hours'] = $hours_map[$store['id']] ?? [];
      $data[] = $this->formatStore($store);
    }

    return new JsonResponse(['data' => $data]);
  }

  /**
   * GET /api/v1/stores/{slug} — single store by slug, with hours + delivery zones.
   */
  public function get(string $slug): JsonResponse {
    $db = $this->bh->getConnection();

    $store = $db->query(
      "SELECT * FROM stores WHERE slug = :slug AND is_active = TRUE",
      [':slug' => $slug]
    )->fetchAssoc();

    if (!$store) {
      return new JsonResponse(['error' => 'Store not found'], 404);
    }

    $store['hours'] = ($this->loadHours($db, [$store['id']]))[$store['id']] ?? [];

    $zones = $db->query(
      "SELECT id, name, zip_codes, delivery_fee_cents, min_order_cents
       FROM delivery_zones WHERE store_id = :sid AND is_active = TRUE",
      [':sid' => $store['id']]
    )->fetchAll(\PDO::FETCH_ASSOC);

    $formatted = $this->formatStore($store);
    $formatted['delivery_zones'] = array_map(function ($z) {
      $z['delivery_fee_cents'] = (int) $z['delivery_fee_cents'];
      $z['min_order_cents'] = (int) $z['min_order_cents'];
      // zip_codes is stored as a Postgres text[] — parse it.
      if (is_string($z['zip_codes'])) {
        $z['zip_codes'] = $this->parsePostgresArray($z['zip_codes']);
      }
      return $z;
    }, $zones);

    return new JsonResponse(['data' => $formatted]);
  }

  /**
   * Load store hours for a batch of store IDs.
   */
  private function loadHours($db, array $store_ids): array {
    if (empty($store_ids)) {
      return [];
    }

    $placeholders = implode(',', array_map(fn($i) => ':sid' . $i, array_keys($store_ids)));
    $args = [];
    foreach (array_values($store_ids) as $i => $id) {
      $args[':sid' . $i] = $id;
    }

    $rows = $db->query(
      "SELECT store_id, day_of_week, open_time, close_time, is_closed
       FROM store_hours WHERE store_id IN ({$placeholders}) ORDER BY day_of_week",
      $args
    )->fetchAll(\PDO::FETCH_ASSOC);

    $map = [];
    foreach ($rows as $row) {
      $map[$row['store_id']][] = [
        'day_of_week' => (int) $row['day_of_week'],
        'open_time' => substr($row['open_time'], 0, 5),
        'close_time' => substr($row['close_time'], 0, 5),
        'is_closed' => (bool) $row['is_closed'],
      ];
    }
    return $map;
  }

  /**
   * Format a raw store row for JSON output.
   */
  private function formatStore(array $store): array {
    return [
      'id' => $store['id'],
      'name' => $store['name'],
      'slug' => $store['slug'],
      'email' => $store['email'],
      'phone' => $store['phone'],
      'address_line1' => $store['address_line1'],
      'city' => $store['city'],
      'state' => $store['state'],
      'zip' => $store['zip'],
      'latitude' => $store['latitude'] !== NULL ? (float) $store['latitude'] : NULL,
      'longitude' => $store['longitude'] !== NULL ? (float) $store['longitude'] : NULL,
      'logo_url' => $store['logo_url'],
      'primary_color' => $store['primary_color'],
      'secondary_color' => $store['secondary_color'],
      'delivery_fee_cents' => (int) $store['delivery_fee_cents'],
      'minimum_order_cents' => (int) $store['minimum_order_cents'],
      'delivery_radius_miles' => (int) $store['delivery_radius_miles'],
      'license_number' => $store['license_number'],
      'is_active' => (bool) $store['is_active'],
      'hours' => $store['hours'] ?? [],
    ];
  }

  /**
   * Parse a PostgreSQL text[] literal like {93436,93437} into a PHP array.
   */
  private function parsePostgresArray(string $value): array {
    $value = trim($value, '{}');
    if ($value === '') {
      return [];
    }
    return array_map('trim', explode(',', $value));
  }

}
