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

## Cloudflare Workers boundary

The storefront is hosted exclusively on Cloudflare Workers. The canonical Worker is
`garhy-market-store`, built from `apps/storefront` in this repository.

- Production branch: `main`; production deployment requires the exact-SHA release gate and explicit approval.
- Preview branches: Cloudflare Worker Previews, isolated from production.
- Build root: `apps/storefront`.
- Runtime: TanStack Start with `@cloudflare/vite-plugin` and Wrangler.
- CI validates the build and browser behavior; Workers Builds owns deployment and Preview URLs.

Do not create, configure, or deploy the storefront through Vercel. Existing Vercel
configuration documents are historical and are not part of the active deployment path.

See `deploy/cloudflare-storefront.md` for the active deployment contract.
