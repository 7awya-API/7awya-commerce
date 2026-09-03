# Vercel Storefront Deployment

## Project role

Use the existing Vercel project `gt-marketplace` only for the TanStack Start storefront. WordPress/WooCommerce remains the commerce backend and system of record.

## Git configuration

Canonical configuration:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview source: pull-request branches validated by the repository Preview workflows; no permanent preview branch is required
- Production source: `main`, promoted only through the explicit exact-SHA release process
- Root Directory: `apps/storefront`

`apps/storefront` is physically tracked in the canonical repository as normal Git files. There is no storefront submodule and no build-time dependency on `Garhy-tech/GT-MARKETPLACE`.

Physical consolidation commit:

`224856aa069fc7763f5f349addc3522837594007`

That commit belongs to the historical consolidation phase. Its content is now part of the canonical repository and does not require the retired integration branch to remain present.

Do not create another Vercel project or change the canonical Root Directory. Repository-root CLI operations are allowed only when they are explicitly linked to the existing `gt-marketplace` project and the project continues to build `apps/storefront` as its Root Directory.

## Framework and build configuration

Use Vercel framework detection for **TanStack Start** with Nitro.

Required Vercel settings:

- Framework Preset: `TanStack Start`
- Root Directory: `apps/storefront`
- Install Command: automatic
- Build Command: automatic
- Output Directory: empty / automatic
- Node.js: 24; the storefront currently declares Node `>=24 <25`

Do **not** set Output Directory to `dist`, `.output`, or `.output/public`. Nitro/Vercel integration must control server and public output automatically.

### Historical failure resolved at configuration level

The historical deployment compiled successfully and then failed because the old Vercel project override expected:

```text
Output Directory = dist
```

That override has been removed. The canonical Preview builds with Nitro's Vercel preset and emits the Vercel Build Output API structure automatically.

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

The canonical repository has automated quality, security, integration, browser and Preview workflows. Every candidate change must be validated on its exact pull-request SHA; a historical passing build is not release evidence for a newer SHA.

## Remaining production gates

1. Provision and verify the protected WordPress/WooCommerce HTTPS origin and its production environment contract.
2. Add only verified origin environment variables to Vercel; do not use placeholder or customer-facing storefront hosts as the backend origin.
3. Run production-like WooCommerce catalog, cart, shipping, checkout, order, payment callback/webhook and rollback tests on the exact release candidate.
4. Keep the custom customer-facing domain untouched until all backend commerce and final-release gates pass.

## Promotion gate

Do not promote a new storefront SHA to `garhy.ai` / `www.garhy.ai` until all of the following pass:

- successful Vercel Preview build for the exact candidate SHA;
- WordPress/WooCommerce API integration tests;
- catalog, search, product, cart, shipping, authentication, checkout, payment callback and order tests;
- RTL/LTR and accessibility review;
- cache and invalidation tests;
- security and secret scanning;
- preview rollback test;
- private WordPress origin and Cloudflare validation;
- explicit final release gate;
- explicit owner approval.
