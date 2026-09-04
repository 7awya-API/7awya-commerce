#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
infra_dir="${root_dir}/deploy/production/infra"

for command_name in terraform curl jq rsync ssh git; do
  command -v "${command_name}" >/dev/null 2>&1 || {
    printf 'ERROR: required command is missing: %s\n' "${command_name}" >&2
    exit 1
  }
done

: "${CLOUDFLARE_API_TOKEN:?CLOUDFLARE_API_TOKEN is required to retrieve the tunnel token at deployment time.}"

approved_release_sha="${APPROVED_RELEASE_SHA:-$(git -C "${root_dir}" rev-parse HEAD)}"
current_sha="$(git -C "${root_dir}" rev-parse HEAD)"

if [[ "${current_sha}" != "${approved_release_sha}" ]]; then
  printf 'ERROR: current SHA %s does not match APPROVED_RELEASE_SHA %s.\n' \
    "${current_sha}" "${approved_release_sha}" >&2
  exit 1
fi

if ! git -C "${root_dir}" diff --quiet || ! git -C "${root_dir}" diff --cached --quiet; then
  printf 'ERROR: deployment requires a clean Git working tree.\n' >&2
  exit 1
fi

droplet_ip="$(terraform -chdir="${infra_dir}" output -raw droplet_ipv4)"
ssh_user="$(terraform -chdir="${infra_dir}" output -raw ssh_user)"
origin_url="$(terraform -chdir="${infra_dir}" output -raw origin_url)"
cloudflare_account_id="$(terraform -chdir="${infra_dir}" output -raw cloudflare_account_id)"
tunnel_id="$(terraform -chdir="${infra_dir}" output -raw cloudflare_tunnel_id)"

token_payload="$(
  curl --fail --silent --show-error \
    "https://api.cloudflare.com/client/v4/accounts/${cloudflare_account_id}/cfd_tunnel/${tunnel_id}/token" \
    --header "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    --header 'Accept: application/json'
)"

tunnel_token="$(jq -er '.result | select(type == "string" and length > 20)' <<<"${token_payload}")"
unset token_payload
trap 'unset tunnel_token' EXIT

ssh_target="${ssh_user}@${droplet_ip}"
ssh_options=(
  -o BatchMode=yes
  -o StrictHostKeyChecking=accept-new
  -o ServerAliveInterval=15
  -o ServerAliveCountMax=4
)

printf 'Waiting for cloud-init bootstrap on %s...\n' "${droplet_ip}"
for attempt in $(seq 1 40); do
  if ssh "${ssh_options[@]}" "${ssh_target}" \
    'test -f /var/lib/gt-marketplace-bootstrap-ready' >/dev/null 2>&1; then
    break
  fi
  if [[ "${attempt}" -eq 40 ]]; then
    printf 'ERROR: cloud-init did not become ready in the allowed retry window.\n' >&2
    exit 1
  fi
  sleep 5
done

ssh "${ssh_options[@]}" "${ssh_target}" \
  'sudo install -d -m 0750 -o gtdeploy -g gtdeploy /srv/gt-marketplace/current'

rsync -az --delete \
  --exclude='.git/' \
  --exclude='node_modules/' \
  --exclude='.wp-env/' \
  --exclude='deploy/production/.env.production' \
  --exclude='deploy/production/secrets/*' \
  --exclude='deploy/production/vendor/*' \
  --exclude='deploy/production/infra/.terraform/' \
  --exclude='deploy/production/infra/*.tfstate*' \
  --exclude='deploy/production/infra/*.tfvars' \
  -e "ssh ${ssh_options[*]}" \
  "${root_dir}/" \
  "${ssh_target}:/srv/gt-marketplace/current/"

build_date="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"
release_tag="sha-${approved_release_sha:0:12}"

ssh "${ssh_options[@]}" "${ssh_target}" bash -s -- \
  "${origin_url}" "${approved_release_sha}" "${build_date}" "${release_tag}" <<'REMOTE'
set -Eeuo pipefail
origin_url="$1"
release_sha="$2"
build_date="$3"
release_tag="$4"

cd /srv/gt-marketplace/current
env_file='deploy/production/.env.production'
env_example='deploy/production/.env.production.example'

if [[ ! -f "${env_file}" ]]; then
  cp "${env_example}" "${env_file}"
  chmod 0600 "${env_file}"
fi

set_env() {
  local key="$1"
  local value="$2"

  if grep -qE "^${key}=" "${env_file}"; then
    sed -i "s|^${key}=.*$|${key}=${value}|" "${env_file}"
  else
    printf '%s=%s\n' "${key}" "${value}" >> "${env_file}"
  fi
}

set_env GT_SITE_URL "${origin_url}"
set_env GT_VCS_REF "${release_sha}"
set_env GT_BUILD_DATE "${build_date}"
set_env GT_RELEASE_TAG "${release_tag}"
set_env GT_BLOG_PUBLIC "0"
set_env GT_ENABLE_HSTS "0"

bash deploy/production/scripts/init-secrets.sh
REMOTE

printf '%s' "${tunnel_token}" | ssh "${ssh_options[@]}" "${ssh_target}" \
  'umask 077; cat > /srv/gt-marketplace/current/deploy/production/secrets/cloudflare_tunnel_token; chmod 0600 /srv/gt-marketplace/current/deploy/production/secrets/cloudflare_tunnel_token'

unset tunnel_token
trap - EXIT

ssh "${ssh_options[@]}" "${ssh_target}" bash -s <<'REMOTE'
set -Eeuo pipefail
cd /srv/gt-marketplace/current
bash deploy/production/scripts/prepare-vendor.sh
bash deploy/production/scripts/validate-origin.sh runtime
bash deploy/production/scripts/deploy.sh
REMOTE

printf 'Waiting for protected origin health: %s\n' "${origin_url}"
for attempt in $(seq 1 36); do
  if curl --fail --silent --show-error \
    --max-time 10 \
    "${origin_url}/wp-json/wc/store/v1/products?per_page=1" >/dev/null; then
    printf 'GT_MARKETPLACE_PRODUCTION_ORIGIN=READY sha=%s origin=%s\n' \
      "${approved_release_sha}" "${origin_url}"
    exit 0
  fi
  if [[ "${attempt}" -eq 36 ]]; then
    printf 'ERROR: protected WooCommerce origin did not become healthy.\n' >&2
    exit 1
  fi
  sleep 5
done
