<?php

namespace Drupal\lompoc_api\Controller;

use Drupal\lompoc_api\Service\BudhoundDatabase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;

/**
 * Returns the currently authenticated user's profile.
 */
class UserController extends ControllerBase {

  protected BudhoundDatabase $bh;

  public function __construct(BudhoundDatabase $budhound_database) {
    $this->bh = $budhound_database;
  }

  public static function create(ContainerInterface $container) {
    return new static($container->get('lompoc_api.budhound_database'));
  }

  /**
   * GET /api/v1/me — current user profile with verification status.
   */
  public function me(): JsonResponse {
    $account = $this->currentUser();
    $uid = $account->id();
    $user = $this->entityTypeManager()->getStorage('user')->load($uid);

    if (!$user) {
      return new JsonResponse(['error' => 'User not found'], 404);
    }

    $age_verified = FALSE;
    if ($user->hasField('field_age_verified') && !$user->get('field_age_verified')->isEmpty()) {
      $age_verified = (bool) $user->get('field_age_verified')->value;
    }

    // Check ID verification status from budhound_db.
    $verification = $this->bh->query(
      "SELECT status FROM id_verifications WHERE drupal_user_id = :uid ORDER BY created_at DESC LIMIT 1",
      [':uid' => $uid]
    )->fetchAssoc();

    $id_status = $verification ? $verification['status'] : 'pending';

    // Check if user is a store employee.
    $employee = $this->bh->query(
      "SELECT se.store_id, se.role, s.name as store_name
       FROM store_employees se JOIN stores s ON s.id = se.store_id
       WHERE se.drupal_user_id = :uid AND se.is_active = TRUE",
      [':uid' => $uid]
    )->fetchAssoc();

    $data = [
      'id' => $user->uuid(),
      'drupal_uid' => (int) $uid,
      'email' => $user->getEmail(),
      'phone' => $user->hasField('field_phone') ? $user->get('field_phone')->value : NULL,
      'first_name' => $user->hasField('field_first_name') ? ($user->get('field_first_name')->value ?? '') : $user->getDisplayName(),
      'last_name' => $user->hasField('field_last_name') ? ($user->get('field_last_name')->value ?? '') : '',
      'age_verified' => $age_verified,
      'id_verification_status' => $id_status,
    ];

    if ($employee) {
      $data['store_id'] = $employee['store_id'];
      $data['store_name'] = $employee['store_name'];
      $data['pos_role'] = $employee['role'];
    }

    return new JsonResponse(['data' => $data]);
  }

}
