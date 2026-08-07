# Applications

This directory contains deployable applications that belong to GT Marketplace but run independently from the WordPress origin.

## `storefront`

`apps/storefront` is currently a **Git submodule bridge** to the restored TanStack Start repository:

- source repository: `https://github.com/Garhy-tech/GT-MARKETPLACE.git`
- historical baseline branch: `enterprise-foundation`
- historical baseline commit: `515c75dc26aaedaba370531ad15a75e65b6240e9` (`Initial enterprise foundation`)
- reviewed integration branch: `integration/wordpress-headless`
- pinned integration commit: `bc822b82ba774a5667c0cc795ce84d4d17530a14`
- source review: `Garhy-tech/GT-MARKETPLACE#1`

The integration branch keeps the restored source history intact while migrating commerce authority to WordPress/WooCommerce. Catalog reads, cart state, shipping calculations, checkout/order creation, payment-method discovery, and store-currency formatting are no longer allowed to operate as parallel Supabase/local commerce sources.

The bridge is intentional while GitHub Actions runner allocation is unavailable. The source repository is public over HTTPS, so the bridge remains compatible with Vercel Git submodule checkout.

Do not advance the submodule pointer without reviewing the source diff, dependency lockfiles, secrets, checkout behavior, and the corresponding source PR.

## Final monorepo state

When a working Git runner or trusted local checkout is available, convert the reviewed bridge into a real subtree by running:

```bash
bash scripts/import-tanstack-storefront.sh
```

The script verifies the source URL, branch, pinned reviewed commit, and WooCommerce integration files; removes the submodule bridge safely; then imports the source history under the same `apps/storefront` prefix using `git subtree`.

## Deployment boundary

Vercel must use `apps/storefront` as the project Root Directory. WordPress, WooCommerce, PHP, Docker, production backup tooling, and the private WordPress origin remain outside this directory and must not be deployed by Vercel.
