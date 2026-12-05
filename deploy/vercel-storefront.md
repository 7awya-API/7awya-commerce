# Vercel Storefront Deployment

> **Status: superseded for storefront CI/CD.** The current target is the existing Cloudflare Worker `garhy-market-store` using Cloudflare Workers Builds. Follow [deploy/cloudflare-storefront-builds.md](./cloudflare-storefront-builds.md). This document is retained as historical Vercel migration context; do not use it to create or promote a Vercel project or alter the production domain.

## Project role

Use the existing Vercel project `gt-marketplace` for the GARHY TECH TanStack Start platform. In the target architecture, GARHY native commerce runs through server functions in the storefront and PostgreSQL/Supabase; WordPress/WooCommerce are not required by the customer runtime.

## Git configuration

Canonical configuration:

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview source: pull-request branches validated by repository Preview workflows
- Production source: `main`, promoted only through the explicit exact-SHA release process
- Root Directory: `apps/storefront`

`apps/storefront` is physically tracked in the canonical repository as normal Git files. There is no storefront submodule and no build-time dependency on a recovery repository.

Do not create another Vercel project or change the canonical Root Directory. Repository-root CLI operations are allowed only when explicitly linked to the existing `gt-marketplace` project.

## Framework and build configuration

Use Vercel framework detection for **TanStack Start** with Nitro.

Required Vercel settings:

- Framework Preset: `TanStack Start`
- Root Directory: `apps/storefront`
- Install Command: automatic
- Build Command: automatic
- Output Directory: empty / automatic
- Node.js: 24; the storefront declares Node `>=24 <25`

Do not set Output Directory to `dist`, `.output`, or `.output/public`. Nitro/Vercel integration controls server/public output.

## Production environment contract

The native commerce server requires these Production variables:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
GT_COMMERCE_CURRENCY   # optional; defaults to OMR
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only and privileged. Never expose it through a `VITE_` variable, client source, HTML, logs, artifacts or repository files.

`GT_COMMERCE_FIXTURE_MODE` is QA-only and must never be configured in Production. The runtime and production-readiness probe both fail closed if fixture mode is enabled in Production.

Browser authentication may continue to use the public Supabase configuration:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
```

The publishable key and service-role key have different trust boundaries and must never be interchanged.

## Commerce boundary

GARHY native commerce is authoritative for:

- catalog products, categories, brands, prices and inventory;
- cart sessions and line-item mutations;
- shipping-rate configuration and selection;
- payment-method capability discovery;
- checkout and order creation;
- inventory decrement and immutable order-item snapshots;
- commerce audit records.

Browser clients call bounded TanStack server functions. The server functions use the service-role credential to access dedicated `commerce_*` tables and transactional RPCs. Browser clients receive neither the service-role key nor direct commerce-table mutation privileges.

Payment providers are enabled only after a reviewed GARHY adapter implements authorization, callback/webhook signature verification, idempotency and reconciliation. A database row alone does not make a gateway production-ready.

## Preview boundary

Protected Preview and browser E2E use `GT_COMMERCE_FIXTURE_MODE=1` with clearly labeled QA-only data.

Preview must remain:

- non-production Vercel target;
- `noindex`, `nofollow`, `noarchive`;
- `Cache-Control: no-store` for protected HTML;
- isolated from production commerce data;
- free of Production domain, DNS and Cloudflare mutations.

## Production readiness

Production readiness is read-only. It reads the Vercel Production environment and invokes `garhy_commerce_health()` through the configured Supabase server credentials.

The gate must fail when:

- the native schema/health RPC is unavailable;
- no active product exists;
- no active category exists;
- no active headless-supported payment method exists;
- shippable products exist but no active shipping rate exists;
- service-role configuration is missing/invalid;
- fixture mode is enabled in Production.

The readiness probe must not create carts, orders or inventory mutations.

## Promotion gate

Do not promote a new storefront SHA to `garhy.ai` / `www.garhy.ai` until all of the following pass on the exact candidate SHA:

- TypeScript/lint/test/build quality gates;
- GARHY native storefront integration contract;
- browser and accessibility E2E;
- protected full-platform Vercel Preview;
- native commerce database migration review and application evidence;
- catalog, cart, stock, shipping and checkout validation against authoritative data;
- payment callback/webhook validation for every enabled gateway;
- authentication, account and order visibility tests;
- Arabic RTL and English LTR review;
- security/secret scanning;
- database backup and restore evidence;
- exact-SHA final release gate;
- explicit owner approval.

The existing release branch and old commerce runtime remain rollback anchors until a post-cutover observation period is complete. Decommissioning legacy WordPress/WooCommerce infrastructure is a separate later operation.
