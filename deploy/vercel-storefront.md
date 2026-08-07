# Vercel Storefront Deployment

## Project role

Use the existing Vercel project `gt-marketplace` only for the TanStack Start storefront. WordPress/WooCommerce remains the commerce backend and system of record.

## Git configuration

Target configuration after reconnecting the Vercel project:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` only after integration approval
- Root Directory: `apps/storefront`

`apps/storefront` is currently a public HTTPS Git submodule pinned to the restored historical TanStack commit `515c75dc26aaedaba370531ad15a75e65b6240e9`. Vercel supports deploying public HTTP(S) Git submodules. The bridge will later be converted to a true `git subtree` without changing the deployment path.

Do not configure Vercel to build the repository root. The root contains WordPress, PHP, Docker, Supabase backend integration, tests, and deployment tooling that do not belong in the Vercel application bundle.

## Framework and build configuration

Use Vercel framework detection for **TanStack Start** with Nitro. The restored source uses `vite build`, generates Nitro `.output` artifacts, and successfully completed both client and SSR compilation in the historical deployment.

Required Vercel project settings:

- Framework Preset: `TanStack Start`
- Root Directory: `apps/storefront`
- Install Command: automatic
- Build Command: automatic
- Output Directory: empty / automatic
- Node.js: use the version supported by the storefront and Vercel; the historical project declared Node `>=22.0.0` and previously built on Vercel's Node 24 runtime

Do **not** set Output Directory to `dist`, `.output`, or `.output/public`. Nitro/Vercel integration must control the server and public output automatically.

### Confirmed historical failure

The historical deployment compiled successfully and failed only after the build because the Vercel project had a stale project-level override expecting:

```text
Output Directory = dist
```

That override must be removed before the first preview deployment from the WordPress-first repository.

## Environment contract

Recommended storefront environment names:

```text
GT_WORDPRESS_ORIGIN
GT_WORDPRESS_API_BASE
GT_WOOCOMMERCE_STORE_API_BASE
GT_PUBLIC_SITE_URL
GT_ALLOWED_ORIGIN_HOSTS
```

Privileged credentials must remain server-only. Never expose WooCommerce consumer secrets, WordPress application passwords, Supabase service-role keys, database credentials, webhook secrets, or Cloudflare origin credentials to browser bundles.

## Commerce boundary

WooCommerce is authoritative for:

- products and categories;
- prices and promotions;
- stock and availability;
- carts and checkout state;
- customers and orders;
- coupons, shipping, and payment configuration.

The restored TanStack source contains historical Supabase integration. It must be audited and migrated so Supabase does not become a competing source of truth for commerce data.

## Promotion gate

Do not attach `garhy.ai` / `www.garhy.ai` to the new storefront deployment until all of the following pass:

- storefront install, typecheck, lint, and production build;
- WordPress/WooCommerce API integration tests;
- catalog, search, product, cart, authentication, checkout, payment callback, and order tests;
- RTL/LTR and accessibility review;
- cache and invalidation tests;
- security and secret scanning;
- preview rollback test;
- private WordPress origin and Cloudflare validation.

## Current blockers

1. The original `Garhy-tech/GT-MARKETPLACE` repository has been restored and is now linked under `apps/storefront`; source access is no longer a blocker.
2. The Vercel connector available in this environment does not expose write operations for changing the Git repository, Root Directory, framework preset, or Output Directory. These project settings still require one Vercel dashboard change or a Vercel API credential with the appropriate project-write scope.
3. GitHub Actions jobs on the WordPress repository continue to fail before runner allocation and return no executable steps or logs. The repository configuration and workflows are prepared, but the runner/account-level issue must be resolved before CI can execute the subtree conversion or builds.
