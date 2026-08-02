#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
vendor_dir="${root_dir}/vendor"
version='10.9.4'
archive="${vendor_dir}/woocommerce-${version}.zip"
checksum_file="${vendor_dir}/SHA256SUMS"
url="https://downloads.wordpress.org/plugin/woocommerce.${version}.zip"

for command_name in curl unzip sha256sum; do
  command -v "$command_name" >/dev/null 2>&1 || {
    printf 'ERROR: %s is required.\n' "$command_name" >&2
    exit 1
  }
done

mkdir -p "$vendor_dir"

temporary_file="$(mktemp "${vendor_dir}/.woocommerce-${version}.XXXXXX")"
trap 'rm -f "$temporary_file"' EXIT

curl \
  --fail \
  --location \
  --proto '=https' \
  --proto-redir '=https' \
  --tlsv1.2 \
  --retry 5 \
  --retry-all-errors \
  --connect-timeout 20 \
  --max-time 300 \
  --output "$temporary_file" \
  "$url"

archive_size="$(stat -c '%s' "$temporary_file")"
if (( archive_size < 1000000 )); then
  printf 'ERROR: downloaded WooCommerce archive is unexpectedly small.\n' >&2
  exit 1
fi

unzip -t "$temporary_file" >/dev/null
unzip -p "$temporary_file" woocommerce/woocommerce.php \
  | grep -Eq "^[[:space:]]*\* Version:[[:space:]]*${version}[[:space:]]*$" || {
    printf 'ERROR: downloaded WooCommerce plugin header does not match version %s.\n' "$version" >&2
    exit 1
  }

mv "$temporary_file" "$archive"
trap - EXIT

(
  cd "$vendor_dir"
  sha256sum "woocommerce-${version}.zip" > SHA256SUMS
  sha256sum --check --strict SHA256SUMS
)

chmod 0644 "$archive" "$checksum_file"
printf 'WooCommerce %s acquired from the official WordPress.org distribution and checksummed.\n' "$version"
