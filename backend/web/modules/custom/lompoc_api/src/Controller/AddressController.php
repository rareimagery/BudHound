<?php

namespace Drupal\lompoc_api\Controller;

use Drupal\lompoc_api\Service\BudhoundDatabase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Customer address management backed by budhound_db.addresses table.
 */
class AddressController extends ControllerBase {

  protected BudhoundDatabase $bh;

  public function __construct(BudhoundDatabase $budhound_database) {
    $this->bh = $budhound_database;
  }

  public static function create(ContainerInterface $container) {
    return new static($container->get('lompoc_api.budhound_database'));
  }

  /**
   * GET /api/v1/addresses — list current user's addresses.
   */
  public function list(): JsonResponse {
    $uid = $this->currentUser()->id();
    $db = $this->bh->getConnection();

    // Ensure the addresses table exists; it may need a migration.
    $rows = $db->query(
      "SELECT id, street, city, state, zip, latitude, longitude, is_default
       FROM addresses WHERE drupal_user_id = :uid ORDER BY is_default DESC, street",
      [':uid' => $uid]
    )->fetchAll(\PDO::FETCH_ASSOC);

    $data = array_map(function ($row) use ($uid) {
      return [
        'id' => $row['id'],
        'user_id' => (string) $uid,
        'street' => $row['street'],
        'city' => $row['city'],
        'state' => $row['state'],
        'zip' => $row['zip'],
        'latitude' => $row['latitude'] !== NULL ? (float) $row['latitude'] : NULL,
        'longitude' => $row['longitude'] !== NULL ? (float) $row['longitude'] : NULL,
        'is_default' => (bool) $row['is_default'],
      ];
    }, $rows);

    return new JsonResponse(['data' => $data]);
  }

  /**
   * POST /api/v1/addresses — create a new address.
   */
  public function createAddress(Request $request): JsonResponse {
    $uid = $this->currentUser()->id();
    $body = json_decode($request->getContent(), TRUE);

    $required = ['street', 'city', 'state', 'zip'];
    foreach ($required as $field) {
      if (empty($body[$field])) {
        return new JsonResponse(['error' => "$field is required"], 422);
      }
    }

    $db = $this->bh->getConnection();
    $id = $this->generateUuid();

    // If marking as default, unset existing default first.
    if (!empty($body['is_default'])) {
      $db->query(
        "UPDATE addresses SET is_default = FALSE WHERE drupal_user_id = :uid",
        [':uid' => $uid]
      );
    }

    $db->query(
      "INSERT INTO addresses (id, drupal_user_id, street, city, state, zip, latitude, longitude, is_default)
       VALUES (:id, :uid, :street, :city, :state, :zip, :lat, :lng, :def)",
      [
        ':id' => $id,
        ':uid' => $uid,
        ':street' => $body['street'],
        ':city' => $body['city'],
        ':state' => $body['state'],
        ':zip' => $body['zip'],
        ':lat' => $body['latitude'] ?? NULL,
        ':lng' => $body['longitude'] ?? NULL,
        ':def' => !empty($body['is_default']),
      ]
    );

    return new JsonResponse([
      'data' => [
        'id' => $id,
        'user_id' => (string) $uid,
        'street' => $body['street'],
        'city' => $body['city'],
        'state' => $body['state'],
        'zip' => $body['zip'],
        'latitude' => isset($body['latitude']) ? (float) $body['latitude'] : NULL,
        'longitude' => isset($body['longitude']) ? (float) $body['longitude'] : NULL,
        'is_default' => !empty($body['is_default']),
      ],
    ], 201);
  }

  private function generateUuid(): string {
    return sprintf(
      '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
      mt_rand(0, 0xffff), mt_rand(0, 0xffff),
      mt_rand(0, 0xffff),
      mt_rand(0, 0x0fff) | 0x4000,
      mt_rand(0, 0x3fff) | 0x8000,
      mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
    );
  }

}
