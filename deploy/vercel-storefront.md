# Vercel Storefront Deployment

## Project role

Use the existing Vercel project `gt-marketplace` only for the TanStack Start storefront. WordPress/WooCommerce remains the commerce backend and system of record.

## Git configuration

Verified configuration:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` only after integration approval
- Root Directory: `apps/storefront`

`apps/storefront` is physically tracked in the canonical repository as normal Git files. There is no storefront submodule and no build-time dependency on `Garhy-tech/GT-MARKETPLACE`.

Physical consolidation commit:

`224856aa069fc7763f5f349addc3522837594007`

Do not configure Vercel to build the repository root. The root contains WordPress, PHP, Docker, Supabase backend integration, tests and deployment tooling that do not belong in the Vercel application bundle.

## Framework and build configuration

Use Vercel framework detection for **TanStack Start** with Nitro.

Required Vercel settings:

- Framework Preset: `TanStack Start`
- Root Directory: `apps/storefront`
- Install Command: automatic
- Build Command: automatic
- Output Directory: empty / automatic
- Node.js: 24 for the current verification target; storefront source declares Node `>=22.0.0`

Do **not** set Output Directory to `dist`, `.output`, or `.output/public`. Nitro/Vercel integration must control server and public output automatically.

### Historical failure resolved at configuration level

The historical deployment compiled successfully and then failed because the old Vercel project override expected:

```text
Output Directory = dist
```

That override has been removed. The canonical Preview now builds with Nitro's Vercel preset and emits the Vercel Build Output API structure automatically.

## Environment contract

Configure:

```text
GT_WORDPRESS_ORIGIN
GT_WORDPRESS_API_BASE
GT_WOOCOMMERCE_STORE_API_BASE
GT_PUBLIC_SITE_URL
GT_ALLOWED_ORIGIN_HOSTS
```

`GT_WORDPRESS_ORIGIN` must point to the protected WordPress origin reachable by Vercel server functions. `GT_WOOCOMMERCE_STORE_API_BASE` may be explicit; otherwise the storefront derives `/wp-json/wc/store/v1` from the configured origin.

Privileged credentials must remain server-only. Never expose WooCommerce consumer secrets, WordPress application passwords, Supabase service-role keys, database credentials, webhook secrets or Cloudflare origin credentials to browser bundles.

## Commerce boundary

WooCommerce is authoritative for:

- catalog products, categories, brands, prices and stock-sensitive reads;
- cart sessions and line-item mutations through Cart-Token;
- customer address synchronization;
- shipping-zone calculations and selected shipping rates;
- checkout/order creation;
- payment-method eligibility and gateway capability discovery;
- store currency used for commerce price formatting.

Third-party gateways are not automatically headless-ready merely because they are enabled. They require an explicit reviewed storefront adapter before exposure.

## Verified storefront build state

Before physical consolidation, the sanitized storefront passed:

- dependency installation;
- TypeScript typecheck;
- ESLint/Prettier validation;
- production TanStack/Vite build.

## Remaining blockers

The Vercel project, Git link, build root, Node version, automatic output handling, protected Preview runtime, browser auth guard and security-header checks are complete.

1. Provision and verify the protected WordPress/WooCommerce HTTPS origin.
2. Add the verified origin environment variables to Vercel; do not use placeholder or customer-facing storefront hosts.
3. Run production-like WooCommerce catalog, cart, shipping, checkout, order, payment callback/webhook and rollback tests.
4. Resolve private-repository GitHub Actions runner availability or replace the temporary helper runner with an approved long-term CI path.
5. Keep the custom customer-facing domain untouched until all backend commerce gates pass.

## Promotion gate

Do not attach `garhy.ai` / `www.garhy.ai` to the new storefront deployment until all of the following pass:

- successful Vercel preview build;
- WordPress/WooCommerce API integration tests;
- catalog, search, product, cart, shipping, authentication, checkout, payment callback and order tests;
- RTL/LTR and accessibility review;
- cache and invalidation tests;
- security and secret scanning;
- preview rollback test;
- private WordPress origin and Cloudflare validation.
