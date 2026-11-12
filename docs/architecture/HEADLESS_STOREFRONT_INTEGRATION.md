# GARHY Native Headless Storefront Integration

## Decision

`Garhy-tech/gt-marketplace-wordpress` remains the canonical project repository during the migration, but WordPress/WooCommerce are no longer the target commerce runtime.

The target production boundary is:

```text
GARHY TECH customer storefront (TanStack Start / Cloudflare Workers)
        |
        | validated server functions only
        v
GARHY Native Commerce service boundary
        |
        | server-only Supabase REST/RPC using service_role
        v
GARHY PostgreSQL commerce schema
```

GARHY owns the commerce domain: products, categories, brands, pricing, inventory, carts, shipping-rate configuration, payment-method eligibility, checkout, orders and audit records.

WordPress/WooCommerce remain only as a rollback/history boundary until the native migration is validated and approved. They must not be required by the new storefront runtime, Preview, browser E2E or production-readiness probe.

## Repository layout

```text
gt-marketplace-wordpress/
├── apps/
│   └── storefront/                     # TanStack Start customer + server boundary
│       └── src/lib/commerce/
│           └── native-commerce.server.ts
├── packages/
├── supabase/
│   └── migrations/
│       ├── 20260904033000_garhy_native_commerce_core.sql
│       └── 20260904040000_garhy_native_commerce_health.sql
├── infrastructure/platform/
└── tests/
```

The repository name is historical and is not an architectural requirement for WordPress. Renaming/restructuring the repository is a separate migration and must not be combined with the commerce cutover.

## Authoritative commerce model

The additive native schema defines dedicated `commerce_*` tables for:

- categories and brands;
- products, price and inventory;
- shipping rates;
- payment-method capability configuration;
- opaque server-managed carts and cart items;
- orders and immutable order-item snapshots;
- commerce audit events.

No production product, promotion, rating, stock, payment or shipping fixture is seeded by the migration. Production readiness fails closed until authoritative commercial data and at least one eligible payment method are actually configured.

## Server boundary

Browser code never receives `SUPABASE_SERVICE_ROLE_KEY` and never directly mutates `commerce_*` tables.

TanStack `createServerFn` handlers expose bounded commerce contracts and dynamically import `native-commerce.server.ts`, which:

1. validates and normalizes inputs;
2. hashes cart tokens with SHA-256 before persistence;
3. uses the server-only Supabase service-role credential;
4. delegates inventory-sensitive mutations and checkout to transactional PostgreSQL RPCs;
5. returns only the fields required by the storefront.

The service-role credential is privileged by design and must exist only as a Cloudflare Worker Production secret. It must never use a `VITE_` prefix or be included in browser bundles, logs, artifacts or Git history.

## Cart and checkout integrity

The native database functions enforce:

- active-product checks;
- positive bounded quantities;
- stock availability before line mutation;
- cart token hashing;
- shipping-rate eligibility by destination country and currency;
- explicit payment-method eligibility;
- immutable price/product snapshots on order items;
- inventory decrement in the same database transaction as order creation;
- cart conversion after successful order creation;
- audit-log creation for checkout.

Payment gateways that require browser/provider-specific fields remain disabled until a reviewed GARHY payment adapter owns authorization, callback/webhook verification, idempotency and reconciliation.

## QA fixture boundary

`GT_COMMERCE_FIXTURE_MODE=1` exists exclusively for CI and Cloudflare Worker Preview. Fixture products are clearly marked QA data and do not represent commercial truth.

The native server throws if fixture mode is enabled while `GARHY_DEPLOYMENT_ENV=production`. Production readiness also rejects any production fixture-mode configuration.

## Production readiness

The read-only RPC `garhy_commerce_health()` reports counts only; it does not create carts, orders or inventory mutations.

Production promotion must fail when any of these conditions is false:

- native schema health contract is available;
- at least one active product exists;
- at least one active category exists;
- at least one active headless-supported payment method exists;
- if active products require shipping, at least one active shipping rate exists;
- Cloudflare Worker Production has valid server-only `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` configuration;
- fixture mode is absent from Production.

## Security requirements

- RLS is enabled and forced on native commerce tables.
- `public`, `anon` and `authenticated` receive no direct commerce-table privileges.
- privileged commerce functions are executable only through the service-role boundary.
- secrets are never committed.
- checkout must remain server-side and fail closed.
- payment provider callbacks must be signature verified and idempotent before any gateway is enabled.
- production logs must not include database responses containing PII or secret material.
- customer PII must be minimized to fields necessary for fulfillment, payment and legal/accounting obligations.

## Migration and rollback

The current release branch remains the rollback anchor while this native work lives on `feat/garhy-native-commerce-20260904` and Draft PR #73.

The native database migrations are additive. They must not be applied to production until Supabase administrative connectivity is healthy and the migration can be reviewed/applied through the approved migration path.

Do not delete legacy WordPress/WooCommerce data or infrastructure as part of the initial native cutover. Decommissioning is a later observation-phase operation after order creation, stock integrity, shipping, payments, callbacks, transactional email, authentication, Arabic RTL, English LTR, backups and restore evidence all pass.

## Public routing

`garhy.ai` and `www.garhy.ai` remain the customer-facing TanStack storefront on Cloudflare Workers.

There is no WordPress/WooCommerce origin in the target GARHY-native architecture. Commerce server functions communicate outbound to the GARHY Supabase/PostgreSQL backend over HTTPS; no customer-facing database hostname or privileged key is exposed in the browser.
