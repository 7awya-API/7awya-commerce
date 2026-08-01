#!/usr/bin/env bash
set -Eeuo pipefail

patterns='(-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|sk-proj-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{20,})'

matches=$(git grep -IlE "$patterns" -- . ':!scripts/check-secrets.sh' || true)
if [[ -n "$matches" ]]; then
  printf 'ERROR: potential credential material detected in:\n%s\n' "$matches" >&2
  exit 1
fi

printf 'Secret-pattern policy: PASS\n'
