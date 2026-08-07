# Applications

This directory contains deployable applications that belong to GT Marketplace but run independently from the WordPress origin.

## `storefront`

`apps/storefront` is the canonical TanStack Start storefront and is physically tracked inside this repository as normal Git files.

Final repository invariant:

- canonical repository: `Garhy-tech/gt-marketplace-wordpress`
- storefront path: `apps/storefront`
- no Git submodule at `apps/storefront`
- no `.gitmodules`
- no runtime/build dependency on another GitHub repository
- WooCommerce/WordPress is the authoritative commerce backend

Physical consolidation commit:

`224856aa069fc7763f5f349addc3522837594007`

The consolidated storefront was materialized from the reviewed and sanitized TanStack source. The source snapshot passed dependency installation, TypeScript typecheck, ESLint/Prettier validation, and a production `vite build` before consolidation.

The storefront integration uses WooCommerce for catalog data, cart state, customer/shipping updates, checkout/order creation, payment-method eligibility, and store-currency formatting. Supabase may remain only for explicitly approved secondary responsibilities and must not become a parallel commerce source of truth.

## Vercel boundary

Do **not** create another Vercel project from the Import Repository screen.

The existing Vercel project `gt-marketplace` is the only customer-facing storefront project that should survive.

Final Vercel Git configuration:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` after integration approval
- Root Directory: `apps/storefront`
- Framework: TanStack Start
- Build Command: automatic
- Output Directory: automatic / empty

WordPress, WooCommerce, PHP, Docker, backup tooling, and the protected WordPress origin remain outside the Vercel build root.

See `docs/architecture/SINGLE_REPOSITORY_FINAL_STATE.md` for the production invariant and remaining promotion gates.
