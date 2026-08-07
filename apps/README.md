# Applications

This directory contains deployable applications that belong to GT Marketplace but run independently from the WordPress origin.

## `storefront`

`apps/storefront` is currently a **temporary Git submodule recovery bridge** to the restored TanStack Start repository:

- source repository: `https://github.com/Garhy-tech/GT-MARKETPLACE.git`
- historical baseline branch: `enterprise-foundation`
- historical baseline commit: `515c75dc26aaedaba370531ad15a75e65b6240e9` (`Initial enterprise foundation`)
- reviewed integration branch: `integration/wordpress-headless`
- pinned integration commit: `bc822b82ba774a5667c0cc795ce84d4d17530a14`
- source review: `Garhy-tech/GT-MARKETPLACE#1`

This bridge is **not an acceptable final architecture**. It exists only to preserve the recovered source while the storefront is consolidated into the canonical repository.

The reviewed TanStack branch migrates commerce authority to WordPress/WooCommerce: catalog reads, cart state, shipping calculations, checkout/order creation, payment-method discovery, and store-currency formatting must not operate as parallel Supabase/local commerce sources.

## Required final single-repository state

The canonical repository is:

`Garhy-tech/gt-marketplace-wordpress`

The final `apps/storefront` path must contain normal Git-tracked TanStack files inside this repository. It must not be mode `160000`, must not require `.gitmodules`, and must not fetch GT Marketplace application code from another repository during a fresh checkout or Vercel build.

Convert the reviewed recovery bridge into normal repository files using:

```bash
bash scripts/import-tanstack-storefront.sh
```

The script verifies the source URL, branch, reviewed commit and WooCommerce integration files; removes the submodule bridge safely; then imports the source history under the same `apps/storefront` prefix using `git subtree`.

After conversion, verify:

```bash
test ! -f .gitmodules
! git ls-files --stage apps/storefront | grep -q '^160000 '
test -f apps/storefront/package.json
```

See `docs/architecture/SINGLE_REPOSITORY_FINAL_STATE.md` for the production invariant.

## Vercel boundary

Do **not** create a second Vercel project from the Import Repository screen.

The existing Vercel project `gt-marketplace` is the only project that should survive. Reconnect it to the canonical GitHub repository only after the storefront has been converted from the temporary submodule into normal tracked files.

Final Vercel Root Directory:

`apps/storefront`

WordPress, WooCommerce, PHP, Docker, production backup tooling, and the private WordPress origin remain outside the Vercel build root.
