#!/usr/bin/env bash
set -euo pipefail

readonly SOURCE_REMOTE="tanstack-origin"
readonly SOURCE_REPOSITORY="${GT_TANSTACK_REPOSITORY:-https://github.com/Garhy-tech/GT-MARKETPLACE.git}"
readonly SOURCE_BRANCH="${GT_TANSTACK_BRANCH:-enterprise-foundation}"
readonly TARGET_PREFIX="apps/storefront"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

command -v git >/dev/null 2>&1 || fail "git is required."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || fail "Run this script from the repository checkout."

if [[ -n "$(git status --porcelain)" ]]; then
  fail "The working tree must be clean before importing the TanStack source."
fi

if [[ -e "$TARGET_PREFIX" ]]; then
  fail "$TARGET_PREFIX already exists. Review it manually before importing."
fi

if git remote get-url "$SOURCE_REMOTE" >/dev/null 2>&1; then
  git remote set-url "$SOURCE_REMOTE" "$SOURCE_REPOSITORY"
else
  git remote add "$SOURCE_REMOTE" "$SOURCE_REPOSITORY"
fi

printf 'Fetching %s from %s...\n' "$SOURCE_BRANCH" "$SOURCE_REPOSITORY"
git fetch --no-tags "$SOURCE_REMOTE" "$SOURCE_BRANCH"

git cat-file -e "FETCH_HEAD^{commit}" 2>/dev/null || fail "The requested source branch did not resolve to a commit."

printf 'Importing source history into %s...\n' "$TARGET_PREFIX"
git subtree add \
  --prefix="$TARGET_PREFIX" \
  "$SOURCE_REMOTE" \
  "$SOURCE_BRANCH"

printf '\nImport complete. Required next steps:\n'
printf '1. Audit imported files for secrets and generated build output.\n'
printf '2. Verify apps/storefront/package.json and TanStack Start build commands.\n'
printf '3. Remove duplicate product, price, stock, order, and promotion data sources.\n'
printf '4. Configure WordPress/WooCommerce API access.\n'
printf '5. Run storefront and WordPress validation before pushing.\n'
