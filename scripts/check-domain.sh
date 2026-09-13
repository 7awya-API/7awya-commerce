#!/usr/bin/env bash
set -Eeuo pipefail

brand='garhy'
legacy_tld='tech'
blocked="${brand}.${legacy_tld}"
canonical='https://garhy.ai'
legacy_snapshot='projects/invitations/mostafa-amira-2026/legacy-source/**'
architecture_doc='docs/architecture/GARHY-ARCHITECTURE-LOCK.md'
architecture_lock='config/garhy-architecture-lock.json'
architecture_validator='scripts/ci/validate-garhy-architecture-lock.mjs'
architecture_workflow='.github/workflows/architecture-lock.yml'
production_cutover_workflow='.github/workflows/production-domain-cutover-pr.yml'
production_workstation='deploy/production/WORKSTATION.md'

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

# The owner approved the store subdomain as the storefront host. Only that exact
# hostname is permitted; other legacy hosts and lookalike suffixes remain blocked.
# IMPORTANT: this script is the Marketplace's migration-time domain guard,
# not the global GARHY architecture authority. The architecture lock files are
# deliberately excluded so they can describe the target separation while the
# Marketplace still carries its current pre-cutover garhy.ai assumptions.
#
# The exact legacy snapshot is immutable migration evidence and can contain
# historical domain references. Active Marketplace code outside these explicit
# governance/evidence boundaries remains subject to the current product policy.
if git grep -nIF -- "$blocked" -- \
  . \
  ":!${legacy_snapshot}" \
  ":!${architecture_doc}" \
  ":!${architecture_lock}" \
  ":!${architecture_validator}" \
  ":!${architecture_workflow}" \
  | sed -E 's/(^|[^[:alnum:]_.-])store\.garhy\.tech([^[:alnum:]_.-]|$)/\1approved-store-host\2/g' \
  | grep -F -- "$blocked"; then
  printf 'ERROR: prohibited legacy domain found in Marketplace tracked files.\n' >&2
  exit 1
fi

required=(
  README.md
  wp-content/themes/gt-marketplace-theme/style.css
  wp-content/plugins/gt-marketplace-core/gt-marketplace-core.php
)

for file in "${required[@]}"; do
  grep -Fq "$canonical" "$file" || {
    printf 'ERROR: current Marketplace canonical domain missing from %s\n' "$file" >&2
    exit 1
  }
done

# Runtime and product code must not introduce arbitrary garhy.ai subdomains.
# Two migration-control files are intentionally excluded from this runtime
# assertion: the cutover workflow records the approved www -> apex redirect,
# and the workstation runbook documents the isolated legacy WordPress origin.
# These exclusions are narrow file-level migration exceptions; they do not
# permit either hostname in storefront source or other tracked runtime files.
if git grep -InE 'https?://([[:alnum:]-]+\.)+garhy\.ai' -- \
  . \
  ':!scripts/check-domain.sh' \
  ":!${legacy_snapshot}" \
  ":!${architecture_doc}" \
  ":!${architecture_lock}" \
  ":!${architecture_validator}" \
  ":!${architecture_workflow}" \
  ":!${production_cutover_workflow}" \
  ":!${production_workstation}"; then
  printf 'ERROR: unapproved garhy.ai subdomain found in Marketplace tracked files.\n' >&2
  exit 1
fi

# Require the first local-part character to be alphanumeric/underscore so
# surrounding YAML/Markdown list markers (for example "-founder@...") are
# not accidentally treated as part of the email address.
mapfile -t discovered_emails < <(
  git grep -IhoE '[[:alnum:]_][[:alnum:]._%+-]*@garhy\.ai' -- \
    . \
    ":!${legacy_snapshot}" \
    ":!${architecture_doc}" \
    ":!${architecture_lock}" \
    ":!${architecture_validator}" \
    ":!${architecture_workflow}" \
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

printf 'Marketplace domain policy: PASS (migration-time scope)\n'
