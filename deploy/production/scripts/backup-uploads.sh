#!/bin/sh
set -eu

mode="${1:-loop}"
retention_days="${GT_BACKUP_RETENTION_DAYS:-14}"
interval_seconds="${GT_BACKUP_INTERVAL_SECONDS:-86400}"
source_dir='/uploads'
backup_dir='/backups'

case "$retention_days" in
  ''|*[!0-9]*)
    printf 'ERROR: GT_BACKUP_RETENTION_DAYS must be a positive integer.\n' >&2
    exit 1
    ;;
esac

case "$interval_seconds" in
  ''|*[!0-9]*)
    printf 'ERROR: GT_BACKUP_INTERVAL_SECONDS must be an integer.\n' >&2
    exit 1
    ;;
esac

if [ "$retention_days" -lt 1 ]; then
  printf 'ERROR: GT_BACKUP_RETENTION_DAYS must be positive.\n' >&2
  exit 1
fi

if [ "$interval_seconds" -lt 300 ]; then
  printf 'ERROR: GT_BACKUP_INTERVAL_SECONDS must be at least 300.\n' >&2
  exit 1
fi

umask 077
mkdir -p "$backup_dir"

validate_source() {
  if find "$source_dir" -type l -print -quit | grep -q .; then
    printf 'ERROR: uploads contain a symbolic link; backup aborted.\n' >&2
    return 1
  fi

  if find "$source_dir" -type f \
    \( -iname '*.php' -o -iname '*.php3' -o -iname '*.php4' -o -iname '*.php5' \
       -o -iname '*.php7' -o -iname '*.php8' -o -iname '*.phtml' -o -iname '*.phar' \) \
    -print -quit | grep -q .; then
    printf 'ERROR: uploads contain an executable PHP-family file; backup aborted.\n' >&2
    return 1
  fi
}

create_backup() {
  timestamp="$(date -u +'%Y%m%dT%H%M%SZ')"
  partial_file="${backup_dir}/wordpress-uploads-${timestamp}.tar.gz.partial"
  final_file="${backup_dir}/wordpress-uploads-${timestamp}.tar.gz"
  checksum_file="${final_file}.sha256"

  validate_source
  tar -C "$source_dir" -czf "$partial_file" .

  if [ ! -s "$partial_file" ]; then
    rm -f "$partial_file"
    printf 'ERROR: uploads backup is empty.\n' >&2
    return 1
  fi

  mv "$partial_file" "$final_file"
  (
    cd "$backup_dir"
    sha256sum "$(basename "$final_file")" > "$(basename "$checksum_file")"
    sha256sum -c "$(basename "$checksum_file")" >/dev/null
  )

  touch "${backup_dir}/.last-uploads-success"
  find "$backup_dir" -type f \
    \( -name 'wordpress-uploads-*.tar.gz' -o -name 'wordpress-uploads-*.tar.gz.sha256' \) \
    -mtime "+${retention_days}" -delete

  printf 'Uploads backup completed: %s\n' "$(basename "$final_file")"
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
    printf 'ERROR: unsupported uploads backup mode: %s\n' "$mode" >&2
    exit 1
    ;;
esac
