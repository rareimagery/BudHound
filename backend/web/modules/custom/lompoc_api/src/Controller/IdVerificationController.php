<?php

namespace Drupal\lompoc_api\Controller;

use Drupal\lompoc_api\Service\BudhoundDatabase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * ID verification upload endpoint.
 *
 * Stores document metadata in budhound_db.id_verifications.
 * Actual files are stored in Drupal's file system (or S3 in production).
 */
class IdVerificationController extends ControllerBase {

  protected BudhoundDatabase $bh;

  public function __construct(BudhoundDatabase $budhound_database) {
    $this->bh = $budhound_database;
  }

  public static function create(ContainerInterface $container) {
    return new static($container->get('lompoc_api.budhound_database'));
  }

  /**
   * POST /api/v1/id-verification — upload ID document for review.
   */
  public function upload(Request $request): JsonResponse {
    $uid = $this->currentUser()->id();

    // Check for duplicate pending submission.
    $existing = $this->bh->query(
      "SELECT id FROM id_verifications WHERE drupal_user_id = :uid AND status = 'pending'",
      [':uid' => $uid]
    )->fetchField();

    if ($existing) {
      return new JsonResponse([
        'error' => 'You already have a pending verification. Please wait for review.',
      ], 409);
    }

    $document_type = $request->request->get('document_type', 'drivers_license');
    $valid_types = ['drivers_license', 'state_id', 'passport'];
    if (!in_array($document_type, $valid_types)) {
      return new JsonResponse(['error' => 'Invalid document_type'], 422);
    }

    // Handle file upload via Drupal file system.
    $document_url = NULL;
    $files = $request->files;
    $uploaded = $files->get('document');

    if ($uploaded) {
      $destination = 'private://id-verifications/' . $uid;
      \Drupal::service('file_system')->prepareDirectory($destination, \Drupal\Core\File\FileSystemInterface::CREATE_DIRECTORY);

      $file = \Drupal::service('file.repository')->writeData(
        file_get_contents($uploaded->getRealPath()),
        $destination . '/' . $uploaded->getClientOriginalName(),
        \Drupal\Core\File\FileExists::Rename
      );

      if ($file) {
        $file->setTemporary();
        $file->save();
        $document_url = $file->getFileUri();
      }
    }

    if (!$document_url) {
      return new JsonResponse(['error' => 'Document file is required'], 422);
    }

    // Insert record into budhound_db.
    $id = sprintf(
      '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
      mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff),
      mt_rand(0, 0x0fff) | 0x4000, mt_rand(0, 0x3fff) | 0x8000,
      mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
    );

    $this->bh->query(
      "INSERT INTO id_verifications (id, drupal_user_id, document_type, document_url, status)
       VALUES (:id, :uid, :type, :url, 'pending')",
      [':id' => $id, ':uid' => $uid, ':type' => $document_type, ':url' => $document_url]
    );

    return new JsonResponse([
      'data' => [
        'id' => $id,
        'status' => 'pending',
        'document_type' => $document_type,
        'message' => 'ID submitted for review. You will be notified once verified.',
      ],
    ], 201);
  }

}
