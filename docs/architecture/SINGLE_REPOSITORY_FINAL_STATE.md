# GT Marketplace — Final Single-Repository Architecture

## Production invariant

GT Marketplace is being finalized around exactly **one canonical GitHub repository** and exactly **one Vercel project** for the customer-facing storefront.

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
- temporary import scripts and consolidation workflows have been removed from the canonical repository after successful transfer;
- physical storefront consolidation was committed as `224856aa069fc7763f5f349addc3522837594007` on `integration/tanstack-storefront`.

### Canonical Vercel project

Existing Vercel project: `gt-marketplace`

Do not create a second Vercel project. Reconnect the existing project to:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Root Directory: `apps/storefront`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` after approval
- Framework: TanStack Start
- Build Command: automatic
- Output Directory: automatic / empty

The historical `dist` Output Directory override must remain removed.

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

Remaining promotion gates:

1. Reconnect the existing Vercel `gt-marketplace` project to the canonical repository.
2. Create a successful Vercel preview from `integration/tanstack-storefront`.
3. Configure the protected WordPress origin/environment contract.
4. Validate catalog, cart, shipping, checkout, payment callbacks/webhooks, authentication, accessibility, caching and rollback in a production-like environment.
5. Resolve private-repository GitHub Actions runner/billing availability for the canonical repository.
6. Merge the integration stack into `main` only after required validation succeeds.
7. Retire the temporary recovery repository only after successful preview/rollback verification and explicit owner approval.

## Recovery repository policy

`Garhy-tech/GT-MARKETPLACE` is no longer required for a normal checkout or build of the canonical project. It is retained temporarily only as a recovery/audit source until Vercel preview and rollback validation are complete. It must not be reintroduced as an application dependency.
