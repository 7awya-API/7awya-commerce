#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo_root="$(cd "${root_dir}/../.." && pwd)"
compose_file="${root_dir}/compose.yml"
backup_compose_file="${root_dir}/compose.backups.yml"
env_file="${root_dir}/.env.production"
release_state_file="${root_dir}/.current-release"
lock_file='/tmp/gt-marketplace-production-deploy.lock'

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

for command_name in docker flock git date awk; do
  command -v "$command_name" >/dev/null 2>&1 || fail "${command_name} is required."
done

docker compose version >/dev/null 2>&1 || fail 'Docker Compose v2 is required.'
[[ -s "$env_file" ]] || fail 'deploy/production/.env.production is missing.'

exec 9>"$lock_file"
flock -n 9 || fail 'another GT Marketplace deployment is already running.'

configured_release="$(
  awk -F= '
    $1 == "GT_RELEASE_TAG" {
      value = substr($0, index($0, "=") + 1)
    }
    END { print value }
  ' "$env_file"
)"
target_release="${GT_RELEASE_TAG:-$configured_release}"

[[ "$target_release" =~ ^[A-Za-z0-9][A-Za-z0-9._-]{2,63}$ ]] \
  || fail 'GT_RELEASE_TAG must contain 3-64 safe tag characters.'

previous_release=''
if [[ -s "$release_state_file" ]]; then
  previous_release="$(tr -d '\r\n' < "$release_state_file")"
  [[ "$previous_release" =~ ^[A-Za-z0-9][A-Za-z0-9._-]{2,63}$ ]] \
    || fail 'the recorded previous release tag is invalid.'
fi

if [[ "$previous_release" == "$target_release" ]]; then
  printf 'Release %s is already recorded as current; validating and reconciling services.\n' "$target_release"
fi

export GT_VCS_REF
export GT_BUILD_DATE
GT_VCS_REF="$(git -C "$repo_root" rev-parse HEAD)"
GT_BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"

compose_for_release() {
  local release="$1"
  shift

  GT_RELEASE_TAG="$release" docker compose \
    --env-file "$env_file" \
    -f "$compose_file" \
    -f "$backup_compose_file" \
    "$@"
}

compose() {
  compose_for_release "$target_release" "$@"
}

wait_for_service() {
  local service="$1"
  local container_id state health attempt

  container_id="$(compose ps -q "$service")"
  [[ -n "$container_id" ]] || fail "service container is missing: ${service}"

  for attempt in $(seq 1 90); do
    state="$(docker inspect --format '{{.State.Status}}' "$container_id" 2>/dev/null || true)"
    health="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container_id" 2>/dev/null || true)"

    if [[ "$state" == 'running' && ( "$health" == 'running' || "$health" == 'healthy' ) ]]; then
      return 0
    fi

    if [[ "$state" == 'exited' || "$state" == 'dead' || "$health" == 'unhealthy' ]]; then
      docker logs --tail 100 "$container_id" >&2 || true
      fail "service failed validation: ${service} (state=${state}, health=${health})"
    fi

    sleep 2
  done

  docker logs --tail 100 "$container_id" >&2 || true
  fail "timed out waiting for service: ${service}"
}

rollback_required=false
rollback_release() {
  local exit_code="$?"
  trap - EXIT INT TERM

  if (( exit_code != 0 )) && [[ "$rollback_required" == true && -n "$previous_release" ]]; then
    printf 'Deployment failed. Restoring application release %s...\n' "$previous_release" >&2
    compose stop cloudflared wp-cron uploads-backup wordpress >/dev/null 2>&1 || true

    if docker image inspect "gt-marketplace-wordpress:${previous_release}" >/dev/null 2>&1; then
      compose_for_release "$previous_release" up -d wordpress wp-cron backup uploads-backup cloudflared || true
    else
      printf 'ERROR: previous image is unavailable; verified database and uploads backups remain intact for manual recovery.\n' >&2
    fi
  fi

  exit "$exit_code"
}

trap 'exit 130' INT
trap 'exit 143' TERM
trap rollback_release EXIT

cd "$root_dir"

"${root_dir}/scripts/prepare-vendor.sh"
"${root_dir}/scripts/validate-origin.sh" runtime

printf 'Building immutable WordPress release %s from %s...\n' "$target_release" "$GT_VCS_REF"
compose build --pull wordpress

printf 'Starting and validating MariaDB...\n'
compose up -d db
wait_for_service db

if [[ -n "$previous_release" ]]; then
  rollback_required=true

  printf 'Stopping public traffic and scheduled writers for a consistent backup...\n'
  compose stop cloudflared wp-cron uploads-backup wordpress >/dev/null 2>&1 || true

  printf 'Creating verified database and uploads backups...\n'
  compose --profile operations run --rm backup-once
  compose --profile operations run --rm uploads-backup-once
fi

printf 'Starting WordPress release %s on its versioned runtime volume...\n' "$target_release"
compose up -d wordpress
wait_for_service wordpress

printf 'Applying deterministic WordPress bootstrap and database upgrades...\n'
compose --profile operations run --rm \
  --entrypoint /bin/sh \
  wordpress-cli \
  /opt/gt-marketplace/bootstrap-wordpress.sh

printf 'Starting cron, database backup, uploads backup, and private Cloudflare connector...\n'
compose up -d wp-cron backup uploads-backup cloudflared

wait_for_service wordpress
wait_for_service wp-cron
wait_for_service backup
wait_for_service uploads-backup
wait_for_service cloudflared

state_tmp="${release_state_file}.tmp"
printf '%s\n' "$target_release" > "$state_tmp"
chmod 0600 "$state_tmp"
mv "$state_tmp" "$release_state_file"

rollback_required=false
trap - EXIT INT TERM

compose ps
printf 'GT Marketplace release %s deployed successfully.\n' "$target_release"
printf 'The previous runtime volume remains available for controlled rollback.\n'
printf 'The origin exposes no host ports; public traffic enters only through Cloudflare Tunnel.\n'
