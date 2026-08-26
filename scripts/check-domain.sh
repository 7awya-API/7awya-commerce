#!/usr/bin/env bash
set -Eeuo pipefail

brand='garhy'
legacy_tld='tech'
blocked="${brand}.${legacy_tld}"
canonical='https://garhy.ai'
www_canonical='https://www.garhy.ai'
wordpress_origin='https://wp.garhy.ai'
legacy_snapshot='projects/invitations/mostafa-amira-2026/legacy-source/**'

approved_emails=(
  'abuse@garhy.ai'
  'business@garhy.ai'
  'careers@garhy.ai'
  'finance@garhy.ai'
  'founder@garhy.ai'
  'hello@garhy.ai'
  'legal@garhy.ai'
  'noreply@garhy.ai'
  'notifications@garhy.ai'
  'partnerships@garhy.ai'
  'privacy@garhy.ai'
  'security@garhy.ai'
  'support@garhy.ai'
)

# The exact legacy snapshot is immutable migration evidence and can contain
# historical domain references. Active code and all migration control files
# outside this boundary remain subject to the repository identity policy.
if git grep -nIF -- "$blocked" -- . ":!${legacy_snapshot}"; then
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

# Public identity remains apex-only with the canonical www redirect alias.
# wp.garhy.ai is the dedicated origin-only WordPress/WooCommerce hostname used
# behind Cloudflare Tunnel. It is not a customer-facing canonical URL.
approved_subdomain_urls=(
  "$www_canonical"
  "$wordpress_origin"
)

mapfile -t discovered_subdomain_urls < <(
  git grep -IhoE 'https?://([[:alnum:]-]+\.)+garhy\.ai' -- \
    . \
    ':!scripts/check-domain.sh' \
    ":!${legacy_snapshot}" \
    | sort -u \
    || true
)

for url in "${discovered_subdomain_urls[@]}"; do
  approved=false
  for allowed in "${approved_subdomain_urls[@]}"; do
    if [[ "$url" == "$allowed" ]]; then
      approved=true
      break
    fi
  done

  if [[ "$approved" != true ]]; then
    printf 'ERROR: unapproved garhy.ai subdomain found: %s\n' "$url" >&2
    exit 1
  fi
done

# Require the first local-part character to be alphanumeric/underscore so
# surrounding YAML/Markdown list markers (for example "-founder@...") are
# not accidentally treated as part of the email address.
mapfile -t discovered_emails < <(
  git grep -IhoE '[[:alnum:]_][[:alnum:]._%+-]*@garhy\.ai' -- \
    . \
    ":!${legacy_snapshot}" \
    | tr '[:upper:]' '[:lower:]' \
    | sort -u \
    || true
)

for email in "${discovered_emails[@]}"; do
  approved=false

  for allowed in "${approved_emails[@]}"; do
    if [[ "$email" == "$allowed" ]]; then
      approved=true
      break
    fi
  done

  if [[ "$approved" != true ]]; then
    printf 'ERROR: unapproved garhy.ai email address found: %s\n' "$email" >&2
    exit 1
  fi
done

printf 'Domain policy: PASS\n'
