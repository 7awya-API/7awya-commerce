# GT Marketplace — Final Single-Repository Architecture

## Production invariant

GT Marketplace uses exactly **one canonical GitHub repository** and exactly **one Vercel project** for the customer-facing storefront.

### Canonical GitHub repository

`Garhy-tech/gt-marketplace-wordpress`

The repository physically contains the TanStack Start storefront under:

`apps/storefront/`

Current verified state:

- `apps/storefront` is a normal Git directory, not mode `160000`;
- `.gitmodules` is absent;
- `apps/storefront/package.json`, `src`, `public`, tests and lockfile are physically tracked in this repository;
- a fresh checkout does not need another GT Marketplace repository to obtain storefront application code;
- the sanitized storefront passed dependency installation, TypeScript typecheck, lint/format validation, and production build before consolidation;
- temporary import scripts and consolidation workflows were removed from the canonical repository after successful transfer;
- physical storefront consolidation was created as commit `224856aa069fc7763f5f349addc3522837594007` during the historical integration phase and its content is now part of the canonical repository;
- no permanent `integration/tanstack-storefront` branch is required for build, Preview, or release operation.

### Canonical Vercel project

Existing Vercel project: `gt-marketplace`

Do not create a second Vercel project. Canonical configuration:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Root Directory: `apps/storefront`
- Preview source: pull-request branches validated by the repository Preview workflows
- Production source: `main`, promoted only through the explicit exact-SHA release process
- Framework: TanStack Start
- Build Command: automatic
- Output Directory: automatic / empty

The historical `dist` Output Directory override must remain absent.

## Backend / commerce authority

WordPress + WooCommerce are the authoritative commerce backend and source of truth for products, categories, prices, inventory, carts, shipping, checkout, payment eligibility, customers and orders.

TanStack Start is the customer-facing headless storefront. Supabase may only be used for explicitly approved secondary services and must not compete with WooCommerce as a commerce source of truth.

## Consolidation status

Completed:

1. Restored and reviewed the historical TanStack source.
2. Migrated catalog reads to WooCommerce.
3. Migrated cart state to WooCommerce Cart-Token.
4. Migrated customer/shipping updates and shipping-rate selection to WooCommerce.
5. Replaced simulated checkout success with real WooCommerce checkout/order creation.
6. Restricted headless payment methods to explicitly supported gateways.
7. Removed fixed client-side currency conversion and now use WooCommerce store currency.
8. Sanitized the storefront source and removed non-deployable recovery artifacts.
9. Passed install, typecheck, lint and production build validation on the sanitized source.
10. Physically consolidated the storefront into `apps/storefront` in the canonical repository.
11. Removed the storefront submodule and `.gitmodules`.
12. Removed migration-only import tooling from the canonical repository.
13. Reconnected Preview validation to the canonical `gt-marketplace` Vercel project.
14. Established GitHub Actions quality, security, browser, Preview and release-gate workflows on the canonical repository.

## Release gates

For every production promotion:

1. Use a pull-request or release branch based on the current approved production lineage; do not depend on a retired permanent integration branch.
2. Produce a successful non-production Vercel Preview for the exact candidate SHA.
3. Verify the protected WordPress/WooCommerce origin and environment contract.
4. Validate catalog, cart, shipping, checkout, payment callbacks/webhooks, authentication, accessibility, caching and rollback in a production-like environment.
5. Require repository quality, security, browser, integration and packaging checks on the exact candidate SHA.
6. Run the explicit final release gate and preserve its evidence before production promotion.
7. Merge or promote only after explicit owner approval; never use a Preview branch as an alternative production source.

## Recovery repository policy

`Garhy-tech/GT-MARKETPLACE` is not required for a normal checkout or build of the canonical project. If it is retained as a historical recovery/audit source, it must not be reintroduced as an application dependency or Vercel production source.
