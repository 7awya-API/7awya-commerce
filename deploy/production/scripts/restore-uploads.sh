#!/bin/sh
set -eu

backup_name="${GT_UPLOADS_BACKUP_FILE:-}"
acknowledgement="${I_UNDERSTAND_THIS_OVERWRITES_UPLOADS:-}"
backup_dir='/backups'
uploads_dir='/uploads'

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

[ "$acknowledgement" = 'YES' ] \
  || fail 'set I_UNDERSTAND_THIS_OVERWRITES_UPLOADS=YES to authorize a destructive uploads restore.'

case "$backup_name" in
  wordpress-uploads-*.tar.gz) ;;
  *) fail 'GT_UPLOADS_BACKUP_FILE must be a generated wordpress-uploads-*.tar.gz filename.' ;;
esac

backup_file="${backup_dir}/${backup_name}"
checksum_file="${backup_file}.sha256"

[ -s "$backup_file" ] || fail 'the requested uploads backup is missing.'
[ -s "$checksum_file" ] || fail 'the requested uploads checksum is missing.'

(
  cd "$backup_dir"
  sha256sum -c "$(basename "$checksum_file")" >/dev/null
)

archive_list='/tmp/gt-uploads-archive-list.txt'
archive_verbose='/tmp/gt-uploads-archive-verbose.txt'
test_dir='/tmp/gt-uploads-restore-test'
rm -rf "$archive_list" "$archive_verbose" "$test_dir"

tar -tzf "$backup_file" > "$archive_list"
tar -tvzf "$backup_file" > "$archive_verbose"

if grep -Eq '^[^d-]' "$archive_verbose"; then
  fail 'uploads archive contains a link or special filesystem entry.'
fi

while IFS= read -r entry; do
  case "$entry" in
    /*|../*|*/../*|*/..)
      fail 'uploads archive contains an unsafe traversal path.'
      ;;
  esac
done < "$archive_list"

mkdir -p "$test_dir"
tar -xzf "$backup_file" -C "$test_dir"

if find "$test_dir" -type l -print -quit | grep -q .; then
  fail 'uploads archive contains a symbolic link.'
fi

if find "$test_dir" -type f \
  \( -iname '*.php' -o -iname '*.php3' -o -iname '*.php4' -o -iname '*.php5' \
     -o -iname '*.php7' -o -iname '*.php8' -o -iname '*.phtml' -o -iname '*.phar' \) \
  -print -quit | grep -q .; then
  fail 'uploads archive contains an executable PHP-family file.'
fi

find "$uploads_dir" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
tar -xzf "$backup_file" -C "$uploads_dir"
rm -rf "$archive_list" "$archive_verbose" "$test_dir"

printf 'Uploads restore completed from %s.\n' "$backup_name"
