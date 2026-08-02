#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo_root="$(cd "${root_dir}/../.." && pwd)"
compose_file="${root_dir}/compose.yml"
env_file="${root_dir}/.env.production"
lock_file='/tmp/gt-marketplace-production-deploy.lock'
runtime_volume='gt-marketplace-wordpress-runtime'

for command_name in docker flock git date; do
  command -v "$command_name" >/dev/null 2>&1 || {
    printf 'ERROR: %s is required.\n' "$command_name" >&2
    exit 1
  }
done

docker compose version >/dev/null 2>&1 || {
  printf 'ERROR: Docker Compose v2 is required.\n' >&2
  exit 1
}

exec 9>"$lock_file"
flock -n 9 || {
  printf 'ERROR: another GT Marketplace deployment is already running.\n' >&2
  exit 1
}

cd "$root_dir"

"${root_dir}/scripts/prepare-vendor.sh"
"${root_dir}/scripts/validate-origin.sh" runtime

export GT_VCS_REF
export GT_BUILD_DATE
GT_VCS_REF="$(git -C "$repo_root" rev-parse HEAD)"
GT_BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"

compose() {
  docker compose --env-file "$env_file" -f "$compose_file" "$@"
}

wait_for_health() {
  local service="$1"
  local container_id health attempt

  container_id="$(compose ps -q "$service")"
  [[ -n "$container_id" ]] || {
    printf 'ERROR: service container is missing: %s\n' "$service" >&2
    return 1
  }

  for attempt in $(seq 1 90); do
    health="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container_id")"

    case "$health" in
      healthy|running)
        return 0
        ;;
      unhealthy|exited|dead)
        printf 'ERROR: service failed health validation: %s (%s)\n' "$service" "$health" >&2
        docker logs --tail 100 "$container_id" >&2 || true
        return 1
        ;;
    esac

    sleep 2
  done

  printf 'ERROR: timed out waiting for service health: %s\n' "$service" >&2
  return 1
}

printf 'Building immutable WordPress release %s...\n' "$GT_VCS_REF"
compose build --pull wordpress

printf 'Starting MariaDB...\n'
compose up -d db
wait_for_health db

if docker volume inspect "$runtime_volume" >/dev/null 2>&1; then
  printf 'Creating a verified pre-deployment database backup...\n'
  compose --profile operations run --rm backup-once

  printf 'Stopping public origin services before immutable runtime replacement...\n'
  compose stop cloudflared wp-cron wordpress >/dev/null 2>&1 || true
  compose rm -f cloudflared wp-cron wordpress >/dev/null 2>&1 || true

  docker volume rm "$runtime_volume" >/dev/null
fi

printf 'Starting the new WordPress runtime...\n'
compose up -d wordpress
wait_for_health wordpress

printf 'Applying deterministic WordPress bootstrap and database upgrades...\n'
compose --profile operations run --rm \
  --entrypoint /bin/sh \
  wordpress-cli \
  /opt/gt-marketplace/bootstrap-wordpress.sh

printf 'Starting cron, backups, and the private Cloudflare connector...\n'
compose up -d wp-cron backup cloudflared

wait_for_health wordpress
compose ps

printf 'GT Marketplace origin deployment completed.\n'
printf 'The origin exposes no host ports; traffic can enter only through the configured Cloudflare Tunnel.\n'
