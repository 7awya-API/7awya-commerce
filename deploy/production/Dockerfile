# syntax=docker/dockerfile:1.7

FROM wordpress:7.0.2-php8.2-apache

ARG WOOCOMMERCE_VERSION=10.9.4
ARG VCS_REF=unknown
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="GT Marketplace WordPress" \
      org.opencontainers.image.vendor="GARHY TECH" \
      org.opencontainers.image.source="https://github.com/Garhy-tech/gt-marketplace-wordpress" \
      org.opencontainers.image.revision="${VCS_REF}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.licenses="Proprietary"

RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends unzip; \
    rm -rf /var/lib/apt/lists/*; \
    a2enmod expires headers remoteip rewrite

COPY deploy/production/vendor/woocommerce-${WOOCOMMERCE_VERSION}.zip /tmp/gt-vendor/woocommerce-${WOOCOMMERCE_VERSION}.zip
COPY deploy/production/vendor/SHA256SUMS /tmp/gt-vendor/SHA256SUMS

RUN set -eux; \
    cd /tmp/gt-vendor; \
    sha256sum --check --strict SHA256SUMS; \
    unzip -q "woocommerce-${WOOCOMMERCE_VERSION}.zip"; \
    grep -Eq "^[[:space:]]*\* Version:[[:space:]]*${WOOCOMMERCE_VERSION}[[:space:]]*$" woocommerce/woocommerce.php; \
    rm -rf /usr/src/wordpress/wp-content/plugins/woocommerce; \
    mv woocommerce /usr/src/wordpress/wp-content/plugins/woocommerce; \
    rm -rf /tmp/gt-vendor

COPY --chown=www-data:www-data wp-content/themes/gt-marketplace-theme /usr/src/wordpress/wp-content/themes/gt-marketplace-theme
COPY --chown=www-data:www-data wp-content/plugins/gt-marketplace-core /usr/src/wordpress/wp-content/plugins/gt-marketplace-core
COPY --chown=www-data:www-data wp-content/mu-plugins /usr/src/wordpress/wp-content/mu-plugins
COPY --chown=www-data:www-data wp-content/uploads/.htaccess /usr/src/wordpress/wp-content/uploads/.htaccess
COPY deploy/production/php.ini /usr/local/etc/php/conf.d/zz-gt-marketplace-production.ini
COPY deploy/production/apache-security.conf /etc/apache2/conf-available/gt-marketplace-security.conf
COPY deploy/production/wordpress-config-extra.php /opt/gt-marketplace/wordpress-config-extra.php

RUN set -eux; \
    a2enconf gt-marketplace-security; \
    rm -f /usr/src/wordpress/wp-content/plugins/hello.php; \
    find /usr/src/wordpress/wp-content/themes/gt-marketplace-theme \
         /usr/src/wordpress/wp-content/plugins/gt-marketplace-core \
         /usr/src/wordpress/wp-content/mu-plugins \
         -type d -exec chmod 0755 {} +; \
    find /usr/src/wordpress/wp-content/themes/gt-marketplace-theme \
         /usr/src/wordpress/wp-content/plugins/gt-marketplace-core \
         /usr/src/wordpress/wp-content/mu-plugins \
         -type f -exec chmod 0644 {} +; \
    chown -R www-data:www-data \
         /usr/src/wordpress/wp-content/themes/gt-marketplace-theme \
         /usr/src/wordpress/wp-content/plugins/gt-marketplace-core \
         /usr/src/wordpress/wp-content/plugins/woocommerce \
         /usr/src/wordpress/wp-content/mu-plugins \
         /usr/src/wordpress/wp-content/uploads; \
    php -l /opt/gt-marketplace/wordpress-config-extra.php; \
    apache2ctl configtest

EXPOSE 80

STOPSIGNAL SIGWINCH
