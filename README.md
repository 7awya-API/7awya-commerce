# GARHY TECH — GT Marketplace

Private, production-oriented marketplace platform for **GARHY TECH**.

- Official company: **GARHY TECH**
- Product: **GT Marketplace**
- Official domain: **https://garhy.ai**
- Default storefront language/direction: **Arabic / RTL**
- Secondary language/direction: **English / LTR**
- Customer web runtime: **TanStack Start on Vercel**
- Target commerce runtime: **GARHY Native Commerce on PostgreSQL/Supabase**
- Release policy: **exact-SHA gates + explicit owner approval**

The repository name is historical. WordPress/WooCommerce assets are still retained during migration as a rollback boundary, but they are not the target commerce runtime and must not be added as new storefront dependencies.

## Target architecture

```text
Customer browser
      |
      v
TanStack Start storefront — apps/storefront
      |
      | validated server functions
      v
GARHY Native Commerce server boundary
      |
      | server-only Supabase REST/RPC
      v
PostgreSQL commerce_* schema
```

GARHY Native Commerce owns authoritative:

- catalog, categories and brands;
- prices and inventory;
- carts and shipping-rate selection;
- payment-method eligibility;
- checkout and order creation;
- immutable order-item snapshots;
- commerce audit events.

The browser never receives `SUPABASE_SERVICE_ROLE_KEY` and has no direct commerce-table write access.

See `docs/architecture/HEADLESS_STOREFRONT_INTEGRATION.md` for the binding runtime decision.

## Native commerce implementation

The migration workstream lives in Draft PR **#73** until validation is complete.

Key files:

```text
apps/storefront/src/lib/commerce/native-commerce.server.ts
apps/storefront/src/lib/api/catalog.functions.ts
apps/storefront/src/lib/api/cart.functions.ts
apps/storefront/src/lib/api/checkout.functions.ts
apps/storefront/src/lib/api/payment-methods.functions.ts
supabase/migrations/20260904033000_garhy_native_commerce_core.sql
supabase/migrations/20260904040000_garhy_native_commerce_health.sql
supabase/migrations/20260904041000_garhy_native_cart_reuse.sql
supabase/migrations/20260904042000_garhy_native_cart_currency_guard.sql
supabase/migrations/20260904043000_garhy_native_checkout_idempotency.sql
```

The schema changes are additive. No production Supabase migration is considered applied merely because it is committed to this repository.

## QA and Preview

Protected Preview and browser E2E use isolated GARHY QA fixture data through `GT_COMMERCE_FIXTURE_MODE=1`.

Fixture mode is forbidden in Vercel Production. Production commerce readiness is read-only and must fail closed if authoritative products/categories/payment/shipping prerequisites are not present.

No fake product ratings, reviews, stock, discounts, orders or payment claims may be seeded into Production to satisfy a test.

## Legacy rollback boundary

The following remain in the repository during the migration observation period:

- `wp-content/`
- traditional WordPress/WooCommerce deployment assets
- historical WooCommerce integration migrations/tests
- PHP quality/security coverage needed to keep the rollback candidate viable

Do not delete these in the same change set that introduces GARHY Native Commerce. Their eventual decommissioning requires separate approval after the native production cutover has demonstrated stable catalog, cart, stock, checkout, payments, orders, notifications, backups and restores.

## Storefront commands

```bash
cd apps/storefront
corepack enable
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
```

Repository validation/security commands remain available through the root workflows and `.codex` scripts.

## Security baseline

- no secrets or `.env` files in Git;
- no service-role credentials in browser variables or bundles;
- no browser-direct privileged commerce CRUD;
- transactional stock/order integrity in PostgreSQL;
- idempotent checkout per source cart;
- payment providers disabled until reviewed GARHY adapters implement callback/webhook verification and reconciliation;
- production DNS/domain promotion remains separate from code migration.

## Brand asset rule

The approved GARHY TECH logo must not be redrawn, distorted, simplified or reinterpreted. Only approved color adaptations are permitted.

## License

Private commercial repository. Distribution licensing is reviewed separately from application deployment.

<!-- Release synchronization marker: GARHY Store verified candidate, 2026-09-12. -->
