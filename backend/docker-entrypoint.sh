#!/bin/bash
set -e

# Directories Drupal must be able to write to at runtime
WRITABLE_DIRS=(
  /var/www/html/web/sites/default/files
  /var/www/html/private
  /var/www/html/tmp
)

for dir in "${WRITABLE_DIRS[@]}"; do
  mkdir -p "$dir"
  chown -R www-data:www-data "$dir"
  chmod -R 775 "$dir"
done

# Ensure settings.php is readable by Apache but not world-writable
if [ -f /var/www/html/web/sites/default/settings.php ]; then
  chmod 644 /var/www/html/web/sites/default/settings.php
fi

# Run the original Apache entrypoint
exec apache2-foreground "$@"
