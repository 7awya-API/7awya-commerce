#!/usr/bin/env bash
set -euo pipefail

readonly SOURCE_REMOTE="tanstack-origin"
readonly SOURCE_REPOSITORY="${GT_TANSTACK_REPOSITORY:-https://github.com/Garhy-tech/GT-MARKETPLACE.git}"
readonly SOURCE_BRANCH="${GT_TANSTACK_BRANCH:-integration/wordpress-headless}"
readonly SOURCE_COMMIT="${GT_TANSTACK_COMMIT:-bc822b82ba774a5667c0cc795ce84d4d17530a14}"
readonly TARGET_PREFIX="apps/storefront"
readonly SUBMODULE_NAME="apps/storefront"

fail() {
  printf 'ERROR: %s\n' "$1" >&2
  exit 1
}

command -v git >/dev/null 2>&1 || fail "git is required."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || fail "Run this script from the repository checkout."
git subtree --help >/dev/null 2>&1 || fail "git subtree support is required."

if [[ -n "$(git status --porcelain)" ]]; then
  fail "The working tree must be clean before converting/importing the TanStack source."
fi

current_mode="$(git ls-files --stage "$TARGET_PREFIX" 2>/dev/null | awk 'NR==1 {print $1}')"
current_sha="$(git ls-files --stage "$TARGET_PREFIX" 2>/dev/null | awk 'NR==1 {print $2}')"

if [[ "$current_mode" == "160000" ]]; then
  if [[ "$current_sha" != "$SOURCE_COMMIT" ]]; then
    fail "The storefront submodule is pinned to $current_sha, expected $SOURCE_COMMIT. Review the source diff before conversion."
  fi

  configured_url="$(git config -f .gitmodules --get "submodule.${SUBMODULE_NAME}.url" 2>/dev/null || true)"
  configured_branch="$(git config -f .gitmodules --get "submodule.${SUBMODULE_NAME}.branch" 2>/dev/null || true)"
  if [[ "$configured_url" != "$SOURCE_REPOSITORY" ]]; then
    fail "Unexpected storefront submodule URL: ${configured_url:-<missing>}"
  fi
  if [[ "$configured_branch" != "$SOURCE_BRANCH" ]]; then
    fail "Unexpected storefront submodule branch: ${configured_branch:-<missing>}"
  fi

  printf 'Removing verified storefront submodule bridge at %s...\n' "$SOURCE_COMMIT"
  git submodule deinit -f -- "$TARGET_PREFIX" >/dev/null 2>&1 || true
  git rm -f "$TARGET_PREFIX"

  if [[ -f .gitmodules ]]; then
    git config -f .gitmodules --remove-section "submodule.${SUBMODULE_NAME}" 2>/dev/null || true
    if grep -q '^\[submodule ' .gitmodules 2>/dev/null; then
      git add .gitmodules
    else
      git rm -f .gitmodules
    fi
  fi

  git commit -m "chore: remove storefront submodule bridge"
elif [[ -e "$TARGET_PREFIX" ]]; then
  fail "$TARGET_PREFIX exists but is not the expected Git submodule. Review it manually before importing."
fi

if git remote get-url "$SOURCE_REMOTE" >/dev/null 2>&1; then
  git remote set-url "$SOURCE_REMOTE" "$SOURCE_REPOSITORY"
else
  git remote add "$SOURCE_REMOTE" "$SOURCE_REPOSITORY"
fi

printf 'Fetching storefront integration branch %s from %s...\n' "$SOURCE_BRANCH" "$SOURCE_REPOSITORY"
git fetch --no-tags "$SOURCE_REMOTE" "$SOURCE_BRANCH"

git cat-file -e "${SOURCE_COMMIT}^{commit}" 2>/dev/null || fail "Pinned storefront commit $SOURCE_COMMIT is not available after fetch."
resolved_branch_sha="$(git rev-parse "${SOURCE_REMOTE}/${SOURCE_BRANCH}")"

if [[ "$resolved_branch_sha" != "$SOURCE_COMMIT" ]]; then
  printf 'NOTICE: %s/%s now points to %s; importing reviewed commit %s instead.\n' \
    "$SOURCE_REMOTE" "$SOURCE_BRANCH" "$resolved_branch_sha" "$SOURCE_COMMIT"
fi

printf 'Importing reviewed TanStack history into %s...\n' "$TARGET_PREFIX"
git subtree add \
  --prefix="$TARGET_PREFIX" \
  "$SOURCE_COMMIT"

[[ -f "$TARGET_PREFIX/package.json" ]] || fail "Subtree import completed without a storefront package.json."

actual_name="$(node -e "const p=require('./${TARGET_PREFIX}/package.json'); process.stdout.write(p.name || '')" 2>/dev/null || true)"
if [[ "$actual_name" != "garhy-tech-marketplace" ]]; then
  fail "Unexpected storefront package identity after import: ${actual_name:-<missing>}"
fi

test -f "$TARGET_PREFIX/src/lib/api/catalog.functions.ts" || fail "WooCommerce catalog adapter missing after import."
test -f "$TARGET_PREFIX/src/lib/api/cart.functions.ts" || fail "WooCommerce cart adapter missing after import."
test -f "$TARGET_PREFIX/src/lib/api/checkout.functions.ts" || fail "WooCommerce checkout adapter missing after import."
test -f "$TARGET_PREFIX/src/lib/api/payment-methods.functions.ts" || fail "Payment-method discovery adapter missing after import."
test -f "$TARGET_PREFIX/src/lib/cart-session.ts" || fail "WooCommerce cart-session adapter missing after import."

grep -q 'updateStoreCustomer' "$TARGET_PREFIX/src/routes/checkout.tsx" || fail "Real WooCommerce shipping flow missing after import."
grep -q 'processStoreCheckout' "$TARGET_PREFIX/src/routes/checkout.tsx" || fail "Real WooCommerce checkout flow missing after import."

printf '\nStorefront subtree import complete.\n'
printf 'Pinned source commit: %s\n' "$SOURCE_COMMIT"
printf 'Required next steps:\n'
printf '1. Run storefront typecheck, lint, build, and end-to-end tests.\n'
printf '2. Configure approved third-party payment adapters before enabling those gateways headlessly.\n'
printf '3. Configure Vercel Root Directory as apps/storefront with automatic TanStack/Nitro output.\n'
printf '4. Validate WordPress origin, shipping zones, payment callbacks, webhooks, cache invalidation, and rollback.\n'
printf '5. Keep the PR in Draft until CI and production-like checkout/payment tests pass.\n'
