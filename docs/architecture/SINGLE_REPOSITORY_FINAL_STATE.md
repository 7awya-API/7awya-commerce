# GT Marketplace — Final Single-Repository Architecture

## Non-negotiable final state

GT Marketplace must end with exactly **one active GitHub repository** and exactly **one Vercel project** for the customer-facing storefront.

### Canonical GitHub repository

`Garhy-tech/gt-marketplace-wordpress`

This repository must physically contain all project source code. The TanStack Start storefront must exist as normal tracked files under:

`apps/storefront/`

The final repository must **not** contain a Git submodule at `apps/storefront`, and the final project must not depend on another GitHub repository at build or runtime.

### Canonical Vercel project

Existing Vercel project: `gt-marketplace`

It must connect only to the canonical GitHub repository above and deploy only:

`apps/storefront`

No second Vercel project should be created for GT Marketplace.

## Backend / commerce authority

WordPress + WooCommerce remain the authoritative commerce backend and source of truth for products, categories, prices, inventory, carts, shipping, checkout, payment eligibility, customers and orders.

TanStack Start is the customer-facing headless storefront and must consume the canonical WooCommerce/WordPress APIs from the same repository contract.

Supabase may only be used for explicitly defined secondary services. It must not compete with WooCommerce as the source of truth for commerce state.

## Temporary recovery bridge

`Garhy-tech/GT-MARKETPLACE` and the current `apps/storefront` submodule are temporary recovery mechanisms only.

They exist solely to preserve and review the restored TanStack history while the source is being consolidated.

They are **not** acceptable as the final architecture.

## Consolidation gate

Before PR #14 can be considered production-ready:

1. Convert `apps/storefront` from Git submodule to normal files using the prepared history-preserving subtree import.
2. Verify `.gitmodules` is removed from the canonical repository.
3. Verify `git ls-files --stage apps/storefront` does not report mode `160000`.
4. Verify the full TanStack source, lockfile and integration adapters are physically tracked in the canonical repository.
5. Run install, typecheck, lint and production build from `apps/storefront`.
6. Run WordPress/PHP/security/runtime validation.
7. Reconnect the existing Vercel `gt-marketplace` project to the canonical repository; do not create a new Vercel project.
8. Configure Vercel Root Directory as `apps/storefront` and remove the historical `dist` Output Directory override.
9. Validate preview catalog, product, cart, shipping, checkout, payments, callbacks/webhooks, security and rollback.
10. Only after successful validation, retire the temporary `Garhy-tech/GT-MARKETPLACE` repository so one active GitHub repository remains.

## Retirement policy for the temporary repository

Do not delete the restored source repository before the subtree import and validation are complete. After the canonical repository contains and validates the complete storefront source, the temporary repository should first be frozen/read-only for rollback verification and then removed only with explicit owner approval.

## Production invariant

The production deployment must be reproducible from a fresh checkout of **one repository** without cloning, fetching or resolving GT Marketplace application code from another repository.
