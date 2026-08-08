#!/bin/sh
set -eu

admin_user_file='/run/secrets/wordpress_admin_user'
admin_password_file='/run/secrets/wordpress_admin_password'

for secret_file in "$admin_user_file" "$admin_password_file"; do
  if [ ! -s "$secret_file" ]; then
    printf 'ERROR: required WordPress administrator secret is missing.\n' >&2
    exit 1
  fi
done

site_url="${GT_SITE_URL:-}"
site_title="${GT_SITE_TITLE:-GT Marketplace}"
admin_email="${GT_ADMIN_EMAIL:-founder@garhy.ai}"
timezone="${GT_TIMEZONE:-UTC}"
currency="${GT_WOOCOMMERCE_CURRENCY:-OMR}"
blog_public="${GT_BLOG_PUBLIC:-0}"
admin_user="$(cat "$admin_user_file")"
admin_password="$(cat "$admin_password_file")"

if [ -z "$site_url" ]; then
  printf 'ERROR: GT_SITE_URL must be set to the protected WordPress origin HTTPS URL.\n' >&2
  exit 1
fi

case "$site_url" in
  https://*) ;;
  *)
    printf 'ERROR: GT_SITE_URL must use HTTPS.\n' >&2
    exit 1
    ;;
esac

site_authority="${site_url#https://}"
case "$site_authority" in
  ''|*'/'*|*'?'*|*'#'*|*'@'*|*':'*)
    printf 'ERROR: GT_SITE_URL must be a bare HTTPS origin hostname with no path, credentials, query, fragment, or explicit port.\n' >&2
    exit 1
    ;;
esac

case "$site_authority" in
  garhy.ai|www.garhy.ai)
    printf 'ERROR: GT_SITE_URL must not use the customer-facing storefront hostname.\n' >&2
    exit 1
    ;;
esac

case "$blog_public" in
  0|1) ;;
  *)
    printf 'ERROR: GT_BLOG_PUBLIC must be 0 or 1.\n' >&2
    exit 1
    ;;
esac

wp_command() {
  if [ "$(id -u)" = '0' ]; then
    wp --allow-root --path=/var/www/html "$@"
  else
    wp --path=/var/www/html "$@"
  fi
}

if ! wp_command core is-installed --quiet >/dev/null 2>&1; then
  wp_command core install \
    --url="$site_url" \
    --title="$site_title" \
    --admin_user="$admin_user" \
    --admin_password="$admin_password" \
    --admin_email="$admin_email" \
    --skip-email
fi

installed_woocommerce_version="$(wp_command plugin get woocommerce --field=version)"
if [ "$installed_woocommerce_version" != '10.9.4' ]; then
  printf 'ERROR: expected WooCommerce 10.9.4, received %s.\n' "$installed_woocommerce_version" >&2
  exit 1
fi

wp_command core update-db --quiet
wp_command plugin activate woocommerce gt-marketplace-core --quiet
wp_command theme activate gt-marketplace-theme --quiet
wp_command option update home "$site_url" --quiet
wp_command option update siteurl "$site_url" --quiet
wp_command option update blogname "$site_title" --quiet
wp_command option update admin_email "$admin_email" --quiet
wp_command option update timezone_string "$timezone" --quiet
wp_command option update blog_public "$blog_public" --quiet
wp_command option update woocommerce_currency "$currency" --quiet
wp_command option update woocommerce_allow_tracking no --quiet
wp_command option update woocommerce_show_marketplace_suggestions no --quiet
wp_command rewrite structure '/%postname%/' --hard --quiet
wp_command rewrite flush --hard --quiet
wp_command cron event run --due-now --quiet >/dev/null 2>&1 || true

unset admin_password
printf 'WordPress bootstrap completed with the approved theme, core plugin, and WooCommerce version.\n'
