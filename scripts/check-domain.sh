#!/usr/bin/env bash
set -Eeuo pipefail

brand='garhy'
legacy_tld='tech'
blocked="${brand}.${legacy_tld}"
canonical='https://garhy.ai'
approved_email_local_parts='(founder|support|business|finance|careers|partnerships|security|legal|privacy|abuse|notifications|hello|noreply)'

if git grep -nIF -- "$blocked" -- .; then
  printf 'ERROR: prohibited legacy domain found in tracked files.\n' >&2
  exit 1
fi

required=(
  README.md
  wp-content/themes/gt-marketplace-theme/style.css
  wp-content/plugins/gt-marketplace-core/gt-marketplace-core.php
)

for file in "${required[@]}"; do
  grep -Fq "$canonical" "$file" || {
    printf 'ERROR: canonical domain missing from %s\n' "$file" >&2
    exit 1
  }
done

if git grep -InE 'https?://([[:alnum:]-]+\.)+garhy\.ai' -- ':!scripts/check-domain.sh'; then
  printf 'ERROR: unapproved garhy.ai subdomain found.\n' >&2
  exit 1
fi

if git grep -InE '[[:alnum:]._%+-]+@garhy\.ai' -- . \
  | grep -Ev "${approved_email_local_parts}@garhy\\.ai"; then
  printf 'ERROR: unapproved garhy.ai email address found.\n' >&2
  exit 1
fi

printf 'Domain policy: PASS\n'
