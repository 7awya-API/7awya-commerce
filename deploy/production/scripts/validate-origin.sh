#!/usr/bin/env bash
set -Eeuo pipefail

mode="${1:-static}"
root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo_root="$(cd "${root_dir}/../.." && pwd)"
compose_file="${root_dir}/compose.yml"
backup_compose_file="${root_dir}/compose.backups.yml"
env_file="${root_dir}/.env.production"
secrets_dir="${root_dir}/secrets"
vendor_dir="${root_dir}/vendor"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

required=(
  "$repo_root/.dockerignore"
  "$root_dir/Dockerfile"
  "$root_dir/compose.yml"
  "$root_dir/compose.backups.yml"
  "$root_dir/php.ini"
  "$root_dir/apache-security.conf"
  "$root_dir/wordpress-config-extra.php"
  "$root_dir/.env.production.example"
  "$root_dir/scripts/init-secrets.sh"
  "$root_dir/scripts/prepare-vendor.sh"
  "$root_dir/scripts/backup.sh"
  "$root_dir/scripts/backup-uploads.sh"
  "$root_dir/scripts/wp-cron.sh"
  "$root_dir/scripts/bootstrap-wordpress.sh"
  "$root_dir/scripts/deploy.sh"
  "$root_dir/scripts/restore-database.sh"
  "$root_dir/scripts/restore-uploads.sh"
)

for file in "${required[@]}"; do
  [[ -s "$file" ]] || fail "required production-origin file is missing: ${file#${repo_root}/}"
done

while IFS= read -r -d '' script; do
  bash -n "$script"
done < <(find "$root_dir/scripts" -type f -name '*.sh' -print0)

php -l "$root_dir/wordpress-config-extra.php" >/dev/null

grep -Fq 'FROM wordpress:7.0.2-php8.2-apache' "$root_dir/Dockerfile"
grep -Fq 'WOOCOMMERCE_VERSION=10.9.4' "$root_dir/Dockerfile"
grep -Fq 'mariadb:11.4.12-noble' "$compose_file"
grep -Fq 'wordpress:cli-2.12.0-php8.2' "$compose_file"
grep -Fq 'cloudflare/cloudflared:2026.7.3' "$compose_file"
grep -Fq 'busybox:1.37.0-musl' "$backup_compose_file"
grep -Fq -- '--token-file' "$compose_file"
grep -Fq 'internal: true' "$compose_file"
grep -Fq 'network_mode: none' "$backup_compose_file"
grep -Fq 'no-new-privileges:true' "$compose_file"
grep -Fq 'no-new-privileges:true' "$backup_compose_file"
grep -Fq 'read_only: true' "$compose_file"
grep -Fq 'read_only: true' "$backup_compose_file"
grep -Fq 'WORDPRESS_DB_PASSWORD_FILE' "$compose_file"
grep -Fq 'MARIADB_ROOT_PASSWORD_FILE' "$compose_file"
grep -Fq 'gt-marketplace-wordpress-runtime-${GT_RELEASE_TAG:-local}' "$backup_compose_file"
grep -Fq 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET' "$root_dir/wordpress-config-extra.php"
grep -Fq 'I_UNDERSTAND_THIS_OVERWRITES_DATABASE=YES' "$root_dir/scripts/restore-database.sh"
grep -Fq 'database_ready=false' "$root_dir/scripts/restore-database.sh"
grep -Fq 'I_UNDERSTAND_THIS_OVERWRITES_UPLOADS=YES' "$root_dir/scripts/restore-uploads.sh"
grep -Fq 'rollback_release EXIT' "$root_dir/scripts/deploy.sh"
grep -Fq 'uploads-backup-once' "$root_dir/scripts/deploy.sh"

if grep -Eq '^[[:space:]]+ports:' "$compose_file" "$backup_compose_file"; then
  fail 'production compose files must not publish host ports.'
fi

if grep -Eq 'image:[[:space:]]+[^#[:space:]]+:latest([[:space:]]|$)' "$compose_file" "$backup_compose_file"; then
  fail 'production compose files must not use latest image tags.'
fi

if git -C "$repo_root" ls-files \
  'deploy/production/secrets/**' \
  'deploy/production/vendor/*.zip' \
  'deploy/production/vendor/SHA256SUMS' \
  'deploy/production/.env.production' \
  'deploy/production/.current-release' \
  | grep -vE '/(README\.md)$' \
  | grep -q .; then
  fail 'runtime secrets, vendor archives, checksums, environment, or release-state files are tracked.'
fi

if [[ "$mode" == 'static' ]]; then
  printf 'Production origin static validation: PASS\n'
  exit 0
fi

if [[ "$mode" != 'runtime' ]]; then
  fail "unsupported validation mode: ${mode}"
fi

for command_name in docker sha256sum unzip; do
  command -v "$command_name" >/dev/null 2>&1 || fail "${command_name} is required for runtime validation."
done

docker compose version >/dev/null 2>&1 || fail 'Docker Compose v2 is required.'
[[ -s "$env_file" ]] || fail 'deploy/production/.env.production is missing.'

configured_site_url="$(
  awk -F= '
    $1 == "GT_SITE_URL" {
      value = substr($0, index($0, "=") + 1)
    }
    END { print value }
  ' "$env_file"
)"

[[ -n "$configured_site_url" ]] \
  || fail 'GT_SITE_URL must be set to the protected WordPress origin HTTPS URL.'
[[ "$configured_site_url" =~ ^https://[^/:?#]+$ ]] \
  || fail 'GT_SITE_URL must be a bare HTTPS origin hostname with no path, credentials, query, fragment, or explicit port.'

configured_site_host="${configured_site_url#https://}"
case "$configured_site_host" in
  garhy.ai|www.garhy.ai)
    fail 'GT_SITE_URL must not use the customer-facing storefront hostname.'
    ;;
esac

if grep -Eq '(PASSWORD|SECRET|TOKEN|AUTH_KEY|AUTH_SALT)=' "$env_file"; then
  fail 'production environment file must not contain secret values.'
fi

check_secret() {
  local name="$1"
  local minimum_length="$2"
  local target="${secrets_dir}/${name}"
  local length mode_bits

  [[ -s "$target" ]] || fail "required Docker secret is missing: ${name}"
  length="$(wc -c < "$target")"
  (( length >= minimum_length )) || fail "Docker secret is too short: ${name}"
  mode_bits="$(stat -c '%a' "$target")"
  [[ "$mode_bits" == '600' || "$mode_bits" == '400' ]] || fail "Docker secret permissions must be 0600 or 0400: ${name}"
}

check_secret wordpress_db_password 32
check_secret mariadb_root_password 32
check_secret wordpress_auth_key 64
check_secret wordpress_secure_auth_key 64
check_secret wordpress_logged_in_key 64
check_secret wordpress_nonce_key 64
check_secret wordpress_auth_salt 64
check_secret wordpress_secure_auth_salt 64
check_secret wordpress_logged_in_salt 64
check_secret wordpress_nonce_salt 64
check_secret supabase_webhook_secret 32
check_secret cloudflare_tunnel_token 100
check_secret wordpress_admin_user 12
check_secret wordpress_admin_password 32

grep -Eq '^eyJ[A-Za-z0-9_-]+' "${secrets_dir}/cloudflare_tunnel_token" \
  || fail 'Cloudflare Tunnel token has an unexpected format.'
grep -Eq '^gt_admin_[a-f0-9]{12}$' "${secrets_dir}/wordpress_admin_user" \
  || fail 'WordPress administrator username has an unexpected format.'

[[ -s "${vendor_dir}/woocommerce-10.9.4.zip" ]] || fail 'WooCommerce vendor archive is missing.'
[[ -s "${vendor_dir}/SHA256SUMS" ]] || fail 'WooCommerce checksum manifest is missing.'
(
  cd "$vendor_dir"
  sha256sum --check --strict SHA256SUMS >/dev/null
)
unzip -p "${vendor_dir}/woocommerce-10.9.4.zip" woocommerce/woocommerce.php \
  | grep -Eq '^[[:space:]]*\* Version:[[:space:]]*10\.9\.4[[:space:]]*$' \
  || fail 'WooCommerce vendor archive does not contain version 10.9.4.'

docker compose \
  --env-file "$env_file" \
  -f "$compose_file" \
  -f "$backup_compose_file" \
  config --quiet

printf 'Production origin runtime validation: PASS\n'
