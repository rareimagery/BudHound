<?php

namespace Drupal\lompoc_api\Service;

use Drupal\Core\Database\Connection;
use Drupal\Core\Database\Database;

/**
 * Provides access to the budhound_db platform database.
 *
 * Drupal's default connection targets drupal_db. All custom platform queries
 * (stores, deliveries, compliance, POS) must go through this service so they
 * hit budhound_db instead.
 */
class BudhoundDatabase {

  protected Connection $drupalDb;

  public function __construct(Connection $drupal_database) {
    $this->drupalDb = $drupal_database;
  }

  /**
   * Returns a PDO connection to budhound_db.
   */
  public function getConnection(): Connection {
    return Database::getConnection('default', 'budhound');
  }

  /**
   * Shorthand: run a query against budhound_db.
   */
  public function query(string $sql, array $args = [], array $options = []) {
    return $this->getConnection()->query($sql, $args, $options);
  }

  /**
   * Returns the Drupal default database connection (drupal_db).
   */
  public function getDrupalConnection(): Connection {
    return $this->drupalDb;
  }

}
