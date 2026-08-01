#!/usr/bin/env bash
set -Eeuo pipefail

printf 'GT Marketplace Codex setup\n'

required=(php composer node npm git)
missing=0
for command_name in "${required[@]}"; do
  if command -v "$command_name" >/dev/null 2>&1; then
    "$command_name" --version | head -n 1
  else
    printf 'Missing required command: %s\n' "$command_name" >&2
    missing=1
  fi
done

if (( missing )); then
  exit 1
fi

composer install --no-interaction --prefer-dist

if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
  printf 'package-lock.json was generated. Review and commit it during Phase 01.\n'
fi

printf 'Setup complete. Run: bash .codex/validate.sh\n'
