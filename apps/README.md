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

The consolidation commit was created during the historical integration phase. Its storefront content is now tracked directly in the canonical repository; there is no permanent `integration/tanstack-storefront` branch dependency.

The consolidated storefront was materialized from the reviewed and sanitized TanStack source. The source snapshot passed dependency installation, TypeScript typecheck, ESLint/Prettier validation, and a production `vite build` before consolidation.

The storefront integration uses WooCommerce for catalog data, cart state, customer/shipping updates, checkout/order creation, payment-method eligibility, and store-currency formatting. Supabase may remain only for explicitly approved secondary responsibilities and must not become a parallel commerce source of truth.

## `email-worker`

`apps/email-worker` is reserved for the canonical GARHY TECH transactional email Worker imported from the owner-provided existing Cloudflare Worker implementation. It must remain part of this repository rather than becoming a second repository or a parallel email system.

Ownership boundary:

- Supabase Auth owns storefront account/authentication email events.
- WooCommerce owns commerce email events.
- GARHY Email Worker owns branded transactional templates/rendering/delivery.
- browser code must never receive Worker API secrets.

The Worker source is integrated only after its exact official brand asset can be preserved and clean-install/security gates pass. Do not substitute, redraw, vectorize, or AI-recreate the GARHY TECH logo.

## Vercel boundary

Do **not** create another Vercel project from the Import Repository screen.

The existing Vercel project `gt-marketplace` is the only customer-facing storefront project that should survive.

Canonical Vercel Git configuration:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview source: pull-request branches validated by the repository Preview workflows; no permanent preview branch is required
- Production source: `main`, promoted only through the explicit exact-SHA release process
- Root Directory: `apps/storefront`
- Framework: TanStack Start
- Build Command: automatic
- Output Directory: automatic / empty

WordPress, WooCommerce, PHP, Docker, backup tooling, the protected WordPress origin, and the email Worker remain outside the Vercel storefront build root.

See `docs/architecture/SINGLE_REPOSITORY_FINAL_STATE.md` for the production invariant and release gates.
