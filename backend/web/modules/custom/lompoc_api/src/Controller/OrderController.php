<?php

namespace Drupal\lompoc_api\Controller;

use Drupal\lompoc_api\Service\BudhoundDatabase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Order endpoints — creates Drupal Commerce orders and records delivery data in budhound_db.
 */
class OrderController extends ControllerBase {

  protected BudhoundDatabase $bh;

  public function __construct(BudhoundDatabase $budhound_database) {
    $this->bh = $budhound_database;
  }

  public static function create(ContainerInterface $container) {
    return new static($container->get('lompoc_api.budhound_database'));
  }

  /**
   * GET /api/v1/orders — list current user's orders.
   */
  public function list(Request $request): JsonResponse {
    $uid = $this->currentUser()->id();
    $storage = $this->entityTypeManager()->getStorage('commerce_order');

    $ids = $storage->getQuery()
      ->accessCheck(TRUE)
      ->condition('uid', $uid)
      ->sort('placed', 'DESC')
      ->range(0, 50)
      ->execute();

    $orders = $storage->loadMultiple($ids);
    $data = array_map([$this, 'formatOrder'], $orders);

    return new JsonResponse(['data' => array_values($data)]);
  }

  /**
   * GET /api/v1/orders/{order_id} — single order by Drupal order ID.
   */
  public function get(string $order_id): JsonResponse {
    $uid = $this->currentUser()->id();
    $order = $this->entityTypeManager()->getStorage('commerce_order')->load($order_id);

    if (!$order || ($order->getCustomerId() != $uid && !$this->currentUser()->hasPermission('administer commerce_order'))) {
      return new JsonResponse(['error' => 'Order not found'], 404);
    }

    $data = $this->formatOrder($order);

    // Attach delivery tracking info from budhound_db.
    $delivery = $this->bh->query(
      "SELECT id, status, estimated_arrival_at, driver_drupal_uid
       FROM deliveries WHERE drupal_order_id = :oid",
      [':oid' => $order_id]
    )->fetchAssoc();

    if ($delivery) {
      $data['delivery'] = [
        'id' => $delivery['id'],
        'status' => $delivery['status'],
        'estimated_arrival_at' => $delivery['estimated_arrival_at'],
        'driver_id' => $delivery['driver_drupal_uid'],
      ];
    }

    return new JsonResponse(['data' => $data]);
  }

  /**
   * POST /api/v1/orders — create a new order.
   *
   * Expected JSON body:
   * {
   *   "store_id": "uuid",
   *   "address_id": "uuid",
   *   "items": [{ "product_id": "drupal_product_id", "quantity": 1 }],
   *   "notes": "optional"
   * }
   */
  public function createOrder(Request $request): JsonResponse {
    $uid = $this->currentUser()->id();
    $body = json_decode($request->getContent(), TRUE);

    if (empty($body['store_id']) || empty($body['items'])) {
      return new JsonResponse(['error' => 'store_id and items are required'], 422);
    }

    $bhDb = $this->bh->getConnection();

    // Validate store exists.
    $store = $bhDb->query(
      "SELECT id, drupal_store_id, delivery_fee_cents FROM stores WHERE id = :sid AND is_active = TRUE",
      [':sid' => $body['store_id']]
    )->fetchAssoc();

    if (!$store) {
      return new JsonResponse(['error' => 'Invalid store'], 422);
    }

    // Validate delivery zone if address provided.
    if (!empty($body['address_id'])) {
      $address = $bhDb->query(
        "SELECT zip FROM addresses WHERE id = :aid AND drupal_user_id = :uid",
        [':aid' => $body['address_id'], ':uid' => $uid]
      )->fetchAssoc();

      if ($address) {
        $zone_ok = $bhDb->query(
          "SELECT 1 FROM delivery_zones WHERE store_id = :sid AND :zip = ANY(zip_codes) AND is_active = TRUE",
          [':sid' => $body['store_id'], ':zip' => $address['zip']]
        )->fetchField();

        if (!$zone_ok) {
          return new JsonResponse(['error' => 'Delivery address is outside this store\'s delivery zone'], 422);
        }
      }
    }

    // Validate stock and build line items.
    $subtotal = 0;
    $order_items = [];

    foreach ($body['items'] as $item) {
      $stock = $bhDb->query(
        "SELECT drupal_product_id, quantity, price_override_cents
         FROM store_product_stock
         WHERE store_id = :sid AND drupal_product_id = :pid AND is_active = TRUE",
        [':sid' => $body['store_id'], ':pid' => $item['product_id']]
      )->fetchAssoc();

      if (!$stock || $stock['quantity'] < ($item['quantity'] ?? 1)) {
        return new JsonResponse([
          'error' => "Product {$item['product_id']} is out of stock or insufficient quantity",
        ], 422);
      }

      // Load product price from Drupal.
      $product = $this->entityTypeManager()->getStorage('commerce_product')->load($item['product_id']);
      if (!$product) {
        return new JsonResponse(['error' => "Product {$item['product_id']} not found"], 422);
      }

      $variation = reset($product->getVariations());
      $price_cents = $stock['price_override_cents']
        ?? (int) round((float) $variation->getPrice()->getNumber() * 100);

      $qty = (int) ($item['quantity'] ?? 1);
      $line_total = $price_cents * $qty;
      $subtotal += $line_total;

      $order_items[] = [
        'product' => $product,
        'variation' => $variation,
        'quantity' => $qty,
        'price_cents' => $price_cents,
      ];
    }

    $delivery_fee = (int) $store['delivery_fee_cents'];
    $tax_cents = (int) round($subtotal * 0.0925); // CA cannabis tax ~9.25% (simplified)
    $total_cents = $subtotal + $delivery_fee + $tax_cents;

    // Create Drupal Commerce order.
    try {
      $drupal_store = $this->entityTypeManager()
        ->getStorage('commerce_store')
        ->load($store['drupal_store_id']);

      $commerce_order = $this->entityTypeManager()
        ->getStorage('commerce_order')
        ->create([
          'type' => 'default',
          'store_id' => $drupal_store ? $drupal_store->id() : 1,
          'uid' => $uid,
          'state' => 'draft',
          'field_notes' => $body['notes'] ?? '',
        ]);

      foreach ($order_items as $oi) {
        $order_item = $this->entityTypeManager()
          ->getStorage('commerce_order_item')
          ->create([
            'type' => 'default',
            'purchased_entity' => $oi['variation'],
            'quantity' => $oi['quantity'],
            'unit_price' => $oi['variation']->getPrice(),
          ]);
        $order_item->save();
        $commerce_order->addItem($order_item);
      }

      $commerce_order->save();

      // Decrement stock in budhound_db.
      foreach ($body['items'] as $item) {
        $bhDb->query(
          "UPDATE store_product_stock SET quantity = quantity - :qty, last_updated = NOW()
           WHERE store_id = :sid AND drupal_product_id = :pid",
          [':qty' => $item['quantity'] ?? 1, ':sid' => $body['store_id'], ':pid' => $item['product_id']]
        );
      }

      // Record daily purchase for compliance tracking.
      $bhDb->query(
        "INSERT INTO daily_purchase_limits (drupal_user_id, purchase_date, order_count, updated_at)
         VALUES (:uid, CURRENT_DATE, 1, NOW())
         ON CONFLICT (drupal_user_id, purchase_date)
         DO UPDATE SET order_count = daily_purchase_limits.order_count + 1, updated_at = NOW()",
        [':uid' => $uid]
      );

      return new JsonResponse([
        'data' => $this->formatOrder($commerce_order),
      ], 201);

    }
    catch (\Exception $e) {
      \Drupal::logger('lompoc_api')->error('Order creation failed: @error', ['@error' => $e->getMessage()]);
      return new JsonResponse(['error' => 'Failed to create order'], 500);
    }
  }

  /**
   * Format a Commerce order entity for JSON output.
   */
  private function formatOrder($order): array {
    $items = [];
    foreach ($order->getItems() as $item) {
      $items[] = [
        'id' => $item->uuid(),
        'product_id' => $item->getPurchasedEntityId(),
        'quantity' => (int) $item->getQuantity(),
        'unit_price_cents' => (int) round((float) $item->getUnitPrice()->getNumber() * 100),
        'line_total_cents' => (int) round((float) $item->getTotalPrice()->getNumber() * 100),
      ];
    }

    $total = $order->getTotalPrice();
    $placed = $order->getPlacedTime();

    return [
      'id' => (string) $order->id(),
      'store_id' => (string) $order->getStoreId(),
      'user_id' => (string) $order->getCustomerId(),
      'status' => $order->getState()->getId(),
      'order_type' => 'online',
      'subtotal_cents' => (int) round((float) ($order->getSubtotalPrice() ? $order->getSubtotalPrice()->getNumber() : 0) * 100),
      'delivery_fee_cents' => 0,
      'tax_cents' => 0,
      'total_cents' => $total ? (int) round((float) $total->getNumber() * 100) : 0,
      'notes' => $order->hasField('field_notes') ? $order->get('field_notes')->value : NULL,
      'placed_at' => $placed ? date('c', $placed) : NULL,
      'delivered_at' => NULL,
      'items' => $items,
    ];
  }

}
