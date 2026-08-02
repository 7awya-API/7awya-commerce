#!/usr/bin/env bash
set -Eeuo pipefail

command -v zip >/dev/null 2>&1 || { printf 'zip is required.\n' >&2; exit 1; }
command -v unzip >/dev/null 2>&1 || { printf 'unzip is required.\n' >&2; exit 1; }
command -v sha256sum >/dev/null 2>&1 || { printf 'sha256sum is required.\n' >&2; exit 1; }

rm -rf dist
mkdir -p dist

(
  cd wp-content/themes
  zip -qr '../../../dist/gt-marketplace-theme.zip' gt-marketplace-theme \
    -x '*/node_modules/*' '*/vendor/*' '*/tests/*' '*.map' '*.log' '.DS_Store'
)

(
  cd wp-content/plugins
  zip -qr '../../../dist/gt-marketplace-core.zip' gt-marketplace-core \
    -x '*/node_modules/*' '*/vendor/*' '*/tests/*' '*.map' '*.log' '.DS_Store'
)

unzip -t dist/gt-marketplace-theme.zip
unzip -t dist/gt-marketplace-core.zip

(
  cd dist
  sha256sum gt-marketplace-theme.zip gt-marketplace-core.zip > SHA256SUMS
  sha256sum --check --strict SHA256SUMS
)

printf 'Release packages and SHA-256 manifest created under dist/.\n'
