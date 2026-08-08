#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
compose_file="${root_dir}/compose.yml"
env_file="${root_dir}/.env.production"
backup_file="${1:-}"
acknowledgement="${I_UNDERSTAND_THIS_OVERWRITES_DATABASE:-}"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

for command_name in docker sha256sum; do
  command -v "$command_name" >/dev/null 2>&1 || fail "${command_name} is required."
done

docker compose version >/dev/null 2>&1 || fail 'Docker Compose v2 is required.'
[[ -s "$env_file" ]] || fail 'deploy/production/.env.production is missing.'

if [[ "$acknowledgement" != 'YES' ]]; then
  fail 'set I_UNDERSTAND_THIS_OVERWRITES_DATABASE=YES to authorize a destructive restore.'
fi

if [[ -z "$backup_file" || ! -f "$backup_file" ]]; then
  fail 'provide an existing SQL backup path.'
fi

backup_file="$(realpath "$backup_file")"
checksum_file="${backup_file}.sha256"
[[ -f "$checksum_file" ]] || fail "matching SHA-256 file is missing: ${checksum_file}"

(
  cd "$(dirname "$backup_file")"
  sha256sum --check --strict "$(basename "$checksum_file")" >/dev/null
)

compose() {
  docker compose --env-file "$env_file" -f "$compose_file" "$@"
}

password_file="${root_dir}/secrets/mariadb_root_password"
[[ -s "$password_file" ]] || fail 'MariaDB root password secret is missing.'

compose stop cloudflared wp-cron wordpress >/dev/null 2>&1 || true
compose up -d db

container_id="$(compose ps -q db)"
[[ -n "$container_id" ]] || fail 'MariaDB container was not created.'

database_ready=false
for attempt in $(seq 1 60); do
  if docker exec "$container_id" healthcheck.sh --connect --innodb_initialized >/dev/null 2>&1; then
    database_ready=true
    break
  fi

  container_state="$(docker inspect --format '{{.State.Status}}' "$container_id" 2>/dev/null || true)"
  if [[ "$container_state" == 'exited' || "$container_state" == 'dead' ]]; then
    docker logs --tail 100 "$container_id" >&2 || true
    fail "MariaDB stopped before restore readiness (${container_state})."
  fi

  sleep 5
done

[[ "$database_ready" == true ]] || {
  docker logs --tail 100 "$container_id" >&2 || true
  fail 'MariaDB did not become ready within five minutes.'
}

printf 'Restoring verified backup %s...\n' "$(basename "$backup_file")"
docker exec -i \
  -e MARIADB_PWD="$(cat "$password_file")" \
  "$container_id" \
  mariadb --user=root --host=127.0.0.1 < "$backup_file"

compose up -d wordpress
printf 'Database restore completed. Public tunnel and cron remain stopped.\n'
printf 'Run deploy.sh to validate the restored state and restart all production services.\n'
