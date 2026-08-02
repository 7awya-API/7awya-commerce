#!/bin/sh
set -u

wp_command() {
  if [ "$(id -u)" = '0' ]; then
    wp --allow-root --path=/var/www/html "$@"
  else
    wp --path=/var/www/html "$@"
  fi
}

until wp_command core is-installed --quiet >/dev/null 2>&1; do
  sleep 10
done

while true; do
  wp_command cron event run --due-now --quiet >/dev/null 2>&1 || true
  sleep 60
done
