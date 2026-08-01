#!/usr/bin/env bash
set -Eeuo pipefail

command -v zip >/dev/null 2>&1 || { printf 'zip is required.\n' >&2; exit 1; }
rm -rf dist
mkdir -p dist

(
  cd wp-content/themes
  zip -qr '../../../dist/gt-marketplace-theme.zip' gt-marketplace-theme \
    -x '*/node_modules/*' '*/vendor/*' '*/tests/*' '*.map'
)

(
  cd wp-content/plugins
  zip -qr '../../../dist/gt-marketplace-core.zip' gt-marketplace-core \
    -x '*/node_modules/*' '*/vendor/*' '*/tests/*' '*.map'
)

unzip -t dist/gt-marketplace-theme.zip
unzip -t dist/gt-marketplace-core.zip
printf 'Release packages created under dist/.\n'
