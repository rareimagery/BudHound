FROM php:8.2-apache

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    libpq-dev \
    libzip-dev \
    zip \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# Install PHP extensions required by Drupal
RUN docker-php-ext-install \
    pdo \
    pdo_pgsql \
    pgsql \
    mbstring \
    exif \
    pcntl \
    bcmath \
    gd \
    zip \
    opcache

# Enable Apache mod_rewrite for Drupal clean URLs
RUN a2enmod rewrite

# Set working directory
WORKDIR /var/www/html

# Configure Apache document root to Drupal's web/ directory
RUN sed -i 's|/var/www/html|/var/www/html/web|g' /etc/apache2/sites-available/000-default.conf

# Configure Apache to allow .htaccess overrides
RUN echo '<Directory /var/www/html/web>\n\
    Options Indexes FollowSymLinks\n\
    AllowOverride All\n\
    Require all granted\n\
</Directory>' >> /etc/apache2/sites-available/000-default.conf

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copy project files
COPY . .

# Install PHP dependencies (skipped if vendor/ already exists from volume)
RUN if [ ! -d "vendor" ]; then composer install --no-dev --optimize-autoloader; fi

# Pre-create all writable directories Drupal needs
RUN mkdir -p \
    /var/www/html/web/sites/default/files \
    /var/www/html/private \
    /var/www/html/tmp \
  && chown -R www-data:www-data \
    /var/www/html/web/sites/default/files \
    /var/www/html/private \
    /var/www/html/tmp \
  && chmod -R 775 \
    /var/www/html/web/sites/default/files \
    /var/www/html/private \
    /var/www/html/tmp

# Entrypoint re-applies ownership after volume mounts override it
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 80

ENTRYPOINT ["docker-entrypoint.sh"]
