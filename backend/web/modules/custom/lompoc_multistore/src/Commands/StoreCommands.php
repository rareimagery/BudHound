<?php

namespace Drupal\lompoc_multistore\Commands;

use Drupal\commerce_store\Entity\Store;
use Drupal\Core\Database\Database;
use Drush\Attributes as CLI;
use Drush\Commands\DrushCommands;

/**
 * Drush commands for managing BudHound dispensary stores.
 */
class StoreCommands extends DrushCommands {

  /**
   * Creates Drupal Commerce store entities for all active Lompoc dispensaries.
   *
   * Reads dispensary data from budhound_db.stores and creates corresponding
   * Drupal Commerce store entities of type "cannabis". Updates the
   * drupal_store_id column in budhound_db so the two databases stay linked.
   *
   * If a store was renamed (e.g. ERBA → Seaweed On Ocean), the existing
   * Drupal entity is updated rather than duplicated.
   */
  #[CLI\Command(name: 'budhound:create-stores', aliases: ['bh-cs'])]
  #[CLI\Usage(name: 'drush budhound:create-stores', description: 'Create Drupal Commerce stores for all active Lompoc dispensaries.')]
  #[CLI\Option(name: 'include-inactive', description: 'Also create stores for inactive/closed dispensaries.')]
  public function createStores(array $options = ['include-inactive' => FALSE]): void {
    $bh = Database::getConnection('default', 'budhound');

    $sql = "SELECT id, drupal_store_id, name, slug, email, phone,
                   address_line1, city, state, zip, is_active
            FROM stores ORDER BY name";
    $rows = $bh->query($sql)->fetchAll(\PDO::FETCH_ASSOC);

    if (empty($rows)) {
      $this->logger()->warning('No stores found in budhound_db.stores. Run the seed data first.');
      return;
    }

    $storage = \Drupal::entityTypeManager()->getStorage('commerce_store');
    $created = 0;
    $updated = 0;
    $skipped = 0;

    foreach ($rows as $row) {
      $active = (bool) $row['is_active'];
      if (!$active && !$options['include-inactive']) {
        $this->logger()->notice("Skipped (inactive): {$row['name']}");
        $skipped++;
        continue;
      }

      $existing = $this->findExistingStore($storage, $bh, $row);

      if ($existing) {
        $this->syncStoreFields($existing, $row);
        $existing->save();
        $this->updateBudhoundLink($bh, $row['id'], (string) $existing->id());
        $this->logger()->notice("Synced: {$row['name']} → Drupal ID {$existing->id()}");
        $updated++;
        continue;
      }

      $store = Store::create([
        'type' => 'cannabis',
        'name' => $row['name'],
        'mail' => $row['email'] ?: 'noreply@budhound.com',
        'address' => [
          'country_code' => 'US',
          'address_line1' => $row['address_line1'],
          'locality' => $row['city'],
          'administrative_area' => $row['state'],
          'postal_code' => $row['zip'],
        ],
        'default_currency' => 'USD',
        'is_default' => ($created === 0 && $updated === 0 && $skipped === 0),
      ]);

      $store->save();
      $drupal_id = (string) $store->id();

      $this->updateBudhoundLink($bh, $row['id'], $drupal_id);

      $this->logger()->success("Created: {$row['name']} → Drupal store ID {$drupal_id}");
      $created++;
    }

    $this->logger()->success("Done. Created: {$created}, Updated: {$updated}, Skipped: {$skipped}");
  }

  /**
   * Lists all Drupal Commerce stores and their budhound_db link status.
   */
  #[CLI\Command(name: 'budhound:list-stores', aliases: ['bh-ls'])]
  #[CLI\Usage(name: 'drush budhound:list-stores', description: 'Show all Drupal Commerce stores with BudHound link status.')]
  public function listStores(): void {
    $storage = \Drupal::entityTypeManager()->getStorage('commerce_store');
    $stores = $storage->loadMultiple();

    if (empty($stores)) {
      $this->logger()->warning('No Drupal Commerce stores found. Run: drush budhound:create-stores');
      return;
    }

    $bh = Database::getConnection('default', 'budhound');

    foreach ($stores as $store) {
      $drupal_id = $store->id();
      $link = $bh->query(
        "SELECT id, name, slug, is_active FROM stores WHERE drupal_store_id = :did",
        [':did' => (string) $drupal_id]
      )->fetchAssoc();

      $status = $link
        ? ($link['is_active'] ? 'active' : 'inactive') . " | BH: {$link['slug']}"
        : 'NOT LINKED';

      $this->io()->writeln(sprintf(
        '  [%s] %s (Drupal ID: %s) — %s',
        $store->get('type')->target_id,
        $store->getName(),
        $drupal_id,
        $status
      ));
    }
  }

  /**
   * Finds an existing Drupal Commerce store by drupal_store_id or name.
   */
  private function findExistingStore($storage, $bh, array $row): ?Store {
    if (!empty($row['drupal_store_id'])) {
      $store = $storage->load($row['drupal_store_id']);
      if ($store) {
        return $store;
      }
    }

    $by_name = $storage->loadByProperties(['name' => $row['name']]);
    if (!empty($by_name)) {
      return reset($by_name);
    }

    return NULL;
  }

  /**
   * Updates a Drupal Commerce store entity with current budhound_db data.
   */
  private function syncStoreFields(Store $store, array $row): void {
    $store->setName($row['name']);
    $store->set('mail', $row['email'] ?: 'noreply@budhound.com');
    $store->set('address', [
      'country_code' => 'US',
      'address_line1' => $row['address_line1'],
      'locality' => $row['city'],
      'administrative_area' => $row['state'],
      'postal_code' => $row['zip'],
    ]);
  }

  /**
   * Updates the drupal_store_id column in budhound_db.stores.
   */
  private function updateBudhoundLink($bh, string $budhound_uuid, string $drupal_id): void {
    $bh->query(
      "UPDATE stores SET drupal_store_id = :did, updated_at = NOW() WHERE id = :bid",
      [':did' => $drupal_id, ':bid' => $budhound_uuid]
    );
  }

}
