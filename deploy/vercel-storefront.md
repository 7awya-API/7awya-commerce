# Vercel Storefront Deployment

## Project role

Use the existing Vercel project `gt-marketplace` only for the TanStack Start storefront. WordPress/WooCommerce remains the commerce backend and system of record.

## Git configuration

Target configuration after reconnecting the Vercel project:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` only after integration approval
- Root Directory: `apps/storefront`

`apps/storefront` is currently a public HTTPS Git submodule pointing to the reviewed source branch `integration/wordpress-headless` at commit `bc822b82ba774a5667c0cc795ce84d4d17530a14`. The historical baseline remains `enterprise-foundation` at `515c75dc26aaedaba370531ad15a75e65b6240e9`. Vercel supports public HTTP(S) Git submodules, and the bridge can later be converted to a true `git subtree` without changing the deployment path.

Do not configure Vercel to build the repository root. The root contains WordPress, PHP, Docker, Supabase backend integration, tests, and deployment tooling that do not belong in the Vercel application bundle.

## Framework and build configuration

Use Vercel framework detection for **TanStack Start** with Nitro. The restored source uses `vite build`, generates Nitro `.output` artifacts, and the historical baseline successfully completed both client and SSR compilation.

Required Vercel project settings:

- Framework Preset: `TanStack Start`
- Root Directory: `apps/storefront`
- Install Command: automatic
- Build Command: automatic
- Output Directory: empty / automatic
- Node.js: 24 for the current verification target; the source declares Node `>=22.0.0`

Do **not** set Output Directory to `dist`, `.output`, or `.output/public`. Nitro/Vercel integration must control server and public output automatically.

### Confirmed historical failure

The historical deployment compiled successfully and failed only after the build because the Vercel project had a stale project-level override expecting:

```text
Output Directory = dist
```

That override must be removed before the first preview deployment from the WordPress-first repository.

## Environment contract

Configure these variables for the storefront deployment:

```text
GT_WORDPRESS_ORIGIN
GT_WORDPRESS_API_BASE
GT_WOOCOMMERCE_STORE_API_BASE
GT_PUBLIC_SITE_URL
GT_ALLOWED_ORIGIN_HOSTS
```

`GT_WORDPRESS_ORIGIN` must point to the protected WordPress origin that Vercel server functions can reach. `GT_WOOCOMMERCE_STORE_API_BASE` may be set explicitly to the WooCommerce Store API base; otherwise the storefront derives `/wp-json/wc/store/v1` from `GT_WORDPRESS_ORIGIN`.

Privileged credentials must remain server-only. Never expose WooCommerce consumer secrets, WordPress application passwords, Supabase service-role keys, database credentials, webhook secrets, or Cloudflare origin credentials to browser bundles.

## Commerce boundary now implemented

WooCommerce is authoritative for:

- catalog products, categories, brands, prices, and stock-sensitive reads;
- cart sessions and line-item mutations through Cart-Token;
- customer address synchronization;
- shipping-zone calculations and selected shipping rates;
- checkout/order creation;
- payment-method eligibility and gateway capability discovery;
- store currency used for commerce price formatting.

Third-party payment gateways are **not** considered headless-ready simply because they are enabled. The canonical WordPress plugin exposes safe gateway metadata and requires an explicit `gt_marketplace_headless_payment_gateway_supported` opt-in after the corresponding TanStack `payment_data`/tokenization adapter is reviewed. Core no-field methods (`cod`, `bacs`, `cheque`) are the conservative defaults.

Supabase may remain for approved authentication, analytics, synchronization, or audit responsibilities, but it must not become a competing product/price/stock/cart/order source of truth.

## Promotion gate

Do not attach `garhy.ai` / `www.garhy.ai` to the new storefront deployment until all of the following pass:

- storefront install, typecheck, lint, and production build;
- WordPress/WooCommerce API integration tests;
- catalog, search, product, cart, shipping, authentication, checkout, payment callback, and order tests;
- RTL/LTR and accessibility review;
- cache and invalidation tests;
- security and secret scanning;
- preview rollback test;
- private WordPress origin and Cloudflare validation.

## Current blockers

1. Source access is resolved: `Garhy-tech/GT-MARKETPLACE` was restored and its reviewed integration is linked under `apps/storefront`.
2. Vercel did not resume Git-triggered preview deployments after the repository restoration. The available Vercel connector can inspect deployments/logs but cannot change the Git repository, Root Directory, framework preset, or Output Directory. A Vercel dashboard project-settings change is still required.
3. GitHub Actions jobs continue to fail before runner allocation and return no executable steps or logs. CI definitions are prepared, but an account/billing/Actions runner-level issue must be resolved before automated checks can execute.
4. The custom domain remains intentionally untouched until a successful preview and production-like checkout/payment validation exist.
