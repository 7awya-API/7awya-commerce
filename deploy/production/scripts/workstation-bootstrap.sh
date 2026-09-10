#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo_root="$(cd "${root_dir}/../.." && pwd)"
env_file="${root_dir}/.env.production"
env_example="${root_dir}/.env.production.example"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

[[ "$(uname -s)" == "Linux" ]] \
  || fail 'This workstation deployment path is supported on native Linux or Windows WSL2. Use WSL2 with Docker Desktop integration on Windows.'

if [[ -n "${WSL_DISTRO_NAME:-}" && "$repo_root" == /mnt/* ]]; then
  fail 'For WSL2, clone the repository inside the Linux filesystem (for example ~/gt-marketplace-wordpress), not under /mnt/c or another Windows-mounted drive. Docker secret permissions must remain enforceable.'
fi

for command_name in \
  docker git openssl awk sed date php curl unzip sha256sum flock stat grep cut chmod cp rm; do
  command -v "$command_name" >/dev/null 2>&1 || fail "${command_name} is required."
done

# The hardened production scripts intentionally rely on GNU stat/flock semantics.
stat -c '%a' "$env_example" >/dev/null 2>&1 \
  || fail 'GNU coreutils stat is required. On Ubuntu/WSL2 install the coreutils package.'

docker compose version >/dev/null 2>&1 || fail 'Docker Compose v2 is required.'
docker info >/dev/null 2>&1 \
  || fail 'Docker Engine is not reachable. Start Docker Desktop/Engine and enable WSL2 integration if applicable.'

if [[ ! -f "$env_file" ]]; then
  cp "$env_example" "$env_file"
  chmod 0600 "$env_file"
fi

"${root_dir}/scripts/init-secrets.sh"

site_url="${GT_SITE_URL:-}"
if [[ -z "$site_url" ]]; then
  site_url="$(awk -F= '$1 == "GT_SITE_URL" { print substr($0, index($0, "=") + 1) }' "$env_file")"
fi

if [[ -z "$site_url" ]]; then
  cat >&2 <<'EOF'
ACTION REQUIRED: set the protected Cloudflare Tunnel origin before deployment.
Example:
  GT_SITE_URL=https://wp.example.com bash deploy/production/scripts/workstation-bootstrap.sh
The hostname must be the dedicated WordPress origin, never the customer storefront host.
EOF
  exit 2
fi

[[ "$site_url" =~ ^https://[^/:?#]+$ ]] \
  || fail 'GT_SITE_URL must be a bare HTTPS hostname with no path, port, credentials, query, fragment, or trailing slash.'

case "${site_url#https://}" in
  garhy.ai|www.garhy.ai)
    fail 'GT_SITE_URL cannot use the customer-facing storefront hostname.'
    ;;
esac

escaped_site_url="$(printf '%s' "$site_url" | sed 's/[&|]/\\&/g')"
if grep -q '^GT_SITE_URL=' "$env_file"; then
  sed -i.bak "s|^GT_SITE_URL=.*$|GT_SITE_URL=${escaped_site_url}|" "$env_file"
  rm -f "${env_file}.bak"
else
  printf '\nGT_SITE_URL=%s\n' "$site_url" >> "$env_file"
fi

release_sha="$(git -C "$repo_root" rev-parse HEAD)"
release_tag="local-$(printf '%s' "$release_sha" | cut -c1-12)"
build_time="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"

sed -i.bak \
  -e "s|^GT_RELEASE_TAG=.*$|GT_RELEASE_TAG=${release_tag}|" \
  -e "s|^GT_VCS_REF=.*$|GT_VCS_REF=${release_sha}|" \
  -e "s|^GT_BUILD_DATE=.*$|GT_BUILD_DATE=${build_time}|" \
  "$env_file"
rm -f "${env_file}.bak"

if [[ ! -s "${root_dir}/secrets/cloudflare_tunnel_token" ]]; then
  cat >&2 <<EOF
ACTION REQUIRED: Cloudflare Tunnel token is still missing.
Place the token locally in:
  ${root_dir}/secrets/cloudflare_tunnel_token
Then run this command again. Do not paste the token into chat, source code, or GitHub.
EOF
  exit 3
fi

chmod 0600 "${root_dir}/secrets/cloudflare_tunnel_token"

printf 'Running vendor preparation and fail-closed origin validation...\n'
"${root_dir}/scripts/prepare-vendor.sh"
"${root_dir}/scripts/validate-origin.sh" runtime

printf 'Preflight complete for %s at %s.\n' "$release_tag" "$site_url"
printf 'Starting the hardened WordPress/WooCommerce origin...\n'
"${root_dir}/scripts/deploy.sh"

printf '\nNEXT: verify the WooCommerce Store API from a separate network:\n'
printf '  GT_WORDPRESS_ORIGIN=%q node scripts/verify-storefront-commerce.mjs\n' "$site_url"
