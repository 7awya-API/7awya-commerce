# HΛW¥Λ × GΛRH¥ TΞCH — Marketplace Platform

Private, production-oriented marketplace platform for **GARHY TECH**.

- Official company: **GARHY TECH**
- Storefront display identity: **HΛW¥Λ × GΛRH¥ TΞCH**
- Official domain: **https://garhy.ai**
- Default storefront language/direction: **Arabic / RTL**
- Secondary language/direction: **English / LTR**
- Customer web runtime: **TanStack Start on Cloudflare** (Vercel retired)
- Settlement currency: **USD** (`GT_COMMERCE_CURRENCY`, default `USD`); other currencies are display-only FX conversions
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

The native commerce implementation is maintained on the active development branches. Release promotion remains gated by exact-SHA validation and explicit owner approval.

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

Fixture mode is forbidden in production on every host: it is allowed only when `GT_RUNTIME_ENV` (or legacy `VERCEL_ENV` / Cloudflare `CF_PAGES_BRANCH` != `main`) resolves to `preview`, `development` or `test`; unknown runtimes fail closed as production. Production commerce readiness is read-only and must fail closed if authoritative products/categories/payment/shipping prerequisites are not present.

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

## Runtime configuration

Server-only environment variables (never exposed to the browser):

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | GARHY Native Commerce database access |
| `GT_RUNTIME_ENV` | `production`, `preview`, `development` or `test`; set `production` on the live store |
| `GT_COMMERCE_CURRENCY` | Settlement currency, default `USD` |
| `RESEND_API_KEY`, `GT_ORDER_EMAIL_FROM` | Optional order confirmation email (Resend free tier) |
| `GT_ORDER_NOTIFY_EMAIL` | Optional internal copy of every new order |
| `GT_PUBLIC_SITE_URL` | Public origin used in emails, default `https://store.garhy.tech` |

## Security baseline

- no secrets or `.env` files in Git;
- no service-role credentials in browser variables or bundles;
- no browser-direct privileged commerce CRUD;
- transactional stock/order integrity in PostgreSQL;
- idempotent checkout per source cart (confirmation emails are never re-sent on replay);
- rate-limited cart mutations and checkout using edge-set client IPs;
- database/provider error text is never returned to shoppers (stable `GARHY_COMMERCE:<CODE>` errors only);
- payment providers disabled until reviewed GARHY adapters implement callback/webhook verification and reconciliation;
- production DNS/domain promotion remains separate from code migration.

## Brand asset rule

The approved GARHY TECH logo must not be redrawn, distorted, simplified or reinterpreted. Only approved color adaptations are permitted. The customer-facing co-brand lockup is exactly `HΛW¥Λ × GΛRH¥ TΞCH`; changing the wordmark does not authorize changes to the approved logo geometry.

## License

Private commercial repository. Distribution licensing is reviewed separately from application deployment.

<!-- Release synchronization marker: GARHY Store verified candidate, 2026-09-12. -->
