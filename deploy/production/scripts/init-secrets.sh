#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
secrets_dir="${root_dir}/secrets"
env_file="${root_dir}/.env.production"
env_example="${root_dir}/.env.production.example"

command -v openssl >/dev/null 2>&1 || {
  printf 'ERROR: openssl is required.\n' >&2
  exit 1
}

umask 077
mkdir -p "$secrets_dir"

write_secret() {
  local name="$1"
  local value="$2"
  local target="${secrets_dir}/${name}"

  if [[ -s "$target" ]]; then
    return
  fi

  printf '%s' "$value" > "$target"
  chmod 0600 "$target"
}

random_base64() {
  local bytes="$1"
  openssl rand -base64 "$bytes" | tr -d '\r\n'
}

write_secret wordpress_db_password "$(random_base64 48)"
write_secret mariadb_root_password "$(random_base64 64)"
write_secret wordpress_auth_key "$(random_base64 64)"
write_secret wordpress_secure_auth_key "$(random_base64 64)"
write_secret wordpress_logged_in_key "$(random_base64 64)"
write_secret wordpress_nonce_key "$(random_base64 64)"
write_secret wordpress_auth_salt "$(random_base64 64)"
write_secret wordpress_secure_auth_salt "$(random_base64 64)"
write_secret wordpress_logged_in_salt "$(random_base64 64)"
write_secret wordpress_nonce_salt "$(random_base64 64)"
write_secret supabase_webhook_secret "$(openssl rand -hex 48)"
write_secret wordpress_admin_user "gt_admin_$(openssl rand -hex 6)"
write_secret wordpress_admin_password "$(random_base64 48)"

if [[ ! -f "$env_file" ]]; then
  cp "$env_example" "$env_file"
  chmod 0600 "$env_file"
fi

if [[ -n "${CLOUDFLARE_TUNNEL_TOKEN:-}" ]]; then
  write_secret cloudflare_tunnel_token "$CLOUDFLARE_TUNNEL_TOKEN"
fi

printf 'Production secrets initialized under deploy/production/secrets/.\n'
printf 'No secret value was printed or committed.\n'

if [[ ! -s "${secrets_dir}/cloudflare_tunnel_token" ]]; then
  printf 'ACTION REQUIRED: place the remotely-managed Cloudflare Tunnel token in %s\n' \
    "${secrets_dir}/cloudflare_tunnel_token"
fi

printf 'ACTION REQUIRED: set GT_MARKETPLACE_WEBHOOK_SECRET in Supabase to the exact contents of %s before enabling order export.\n' \
  "${secrets_dir}/supabase_webhook_secret"
