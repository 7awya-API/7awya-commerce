#!/usr/bin/env bash
set -Eeuo pipefail

mode="${1:-loop}"
database="${GT_BACKUP_DATABASE:-gt_marketplace}"
retention_days="${GT_BACKUP_RETENTION_DAYS:-14}"
interval_seconds="${GT_BACKUP_INTERVAL_SECONDS:-86400}"
password_file="${MARIADB_ROOT_PASSWORD_FILE:-/run/secrets/mariadb_root_password}"
backup_dir='/backups'
client_config='/tmp/gt-marketplace-mariadb.cnf'

if [[ ! "$retention_days" =~ ^[0-9]+$ ]] || (( retention_days < 1 )); then
  printf 'ERROR: GT_BACKUP_RETENTION_DAYS must be a positive integer.\n' >&2
  exit 1
fi

if [[ ! "$interval_seconds" =~ ^[0-9]+$ ]] || (( interval_seconds < 300 )); then
  printf 'ERROR: GT_BACKUP_INTERVAL_SECONDS must be at least 300.\n' >&2
  exit 1
fi

if [[ ! -s "$password_file" ]]; then
  printf 'ERROR: MariaDB root password secret is missing.\n' >&2
  exit 1
fi

umask 077
mkdir -p "$backup_dir"

cat > "$client_config" <<EOF
[client]
host=db
user=root
password=$(cat "$password_file")
protocol=tcp
EOF
chmod 0600 "$client_config"
trap 'rm -f "$client_config"' EXIT

wait_for_database() {
  local attempt

  for attempt in $(seq 1 60); do
    if mariadb-admin --defaults-extra-file="$client_config" ping --silent >/dev/null 2>&1; then
      return 0
    fi
    sleep 5
  done

  printf 'ERROR: MariaDB did not become ready for backup.\n' >&2
  return 1
}

create_backup() {
  local timestamp partial_file final_file checksum_file

  wait_for_database
  timestamp="$(date -u +'%Y%m%dT%H%M%SZ')"
  partial_file="${backup_dir}/${database}-${timestamp}.sql.partial"
  final_file="${backup_dir}/${database}-${timestamp}.sql"
  checksum_file="${final_file}.sha256"

  mariadb-dump \
    --defaults-extra-file="$client_config" \
    --single-transaction \
    --quick \
    --routines \
    --events \
    --triggers \
    --hex-blob \
    --default-character-set=utf8mb4 \
    --databases "$database" \
    > "$partial_file"

  test -s "$partial_file" || {
    rm -f "$partial_file"
    printf 'ERROR: MariaDB backup is empty.\n' >&2
    return 1
  }

  mv "$partial_file" "$final_file"
  sha256sum "$final_file" > "$checksum_file"
  sha256sum --check --strict "$checksum_file" >/dev/null
  touch "${backup_dir}/.last-success"

  find "$backup_dir" -type f \
    \( -name "${database}-*.sql" -o -name "${database}-*.sql.sha256" \) \
    -mtime "+${retention_days}" -delete

  printf 'Database backup completed: %s\n' "$(basename "$final_file")"
}

case "$mode" in
  once)
    create_backup
    ;;
  loop)
    while true; do
      create_backup
      sleep "$interval_seconds"
    done
    ;;
  *)
    printf 'ERROR: unsupported backup mode: %s\n' "$mode" >&2
    exit 1
    ;;
esac
