#!/usr/bin/env bash
set -Eeuo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
compose_file="${root_dir}/compose.yml"
env_file="${root_dir}/.env.production"
backup_file="${1:-}"
acknowledgement="${I_UNDERSTAND_THIS_OVERWRITES_DATABASE:-}"

if [[ "$acknowledgement" != 'YES' ]]; then
  printf 'ERROR: set I_UNDERSTAND_THIS_OVERWRITES_DATABASE=YES to authorize a destructive restore.\n' >&2
  exit 1
fi

if [[ -z "$backup_file" || ! -f "$backup_file" ]]; then
  printf 'ERROR: provide an existing SQL backup path.\n' >&2
  exit 1
fi

checksum_file="${backup_file}.sha256"
if [[ ! -f "$checksum_file" ]]; then
  printf 'ERROR: matching SHA-256 file is missing: %s\n' "$checksum_file" >&2
  exit 1
fi

(
  cd "$(dirname "$backup_file")"
  sha256sum --check --strict "$(basename "$checksum_file")"
)

compose() {
  docker compose --env-file "$env_file" -f "$compose_file" "$@"
}

compose stop cloudflared wp-cron wordpress >/dev/null 2>&1 || true
compose up -d db

password_file="${root_dir}/secrets/mariadb_root_password"
[[ -s "$password_file" ]] || {
  printf 'ERROR: MariaDB root password secret is missing.\n' >&2
  exit 1
}

container_id="$(compose ps -q db)"
for attempt in $(seq 1 60); do
  if docker exec "$container_id" healthcheck.sh --connect --innodb_initialized >/dev/null 2>&1; then
    break
  fi
  sleep 5

done

printf 'Restoring verified backup %s...\n' "$(basename "$backup_file")"
docker exec -i \
  -e MARIADB_PWD="$(cat "$password_file")" \
  "$container_id" \
  mariadb --user=root --host=127.0.0.1 < "$backup_file"

compose up -d wordpress
printf 'Database restore completed. Run deploy.sh to revalidate and start all public services.\n'
