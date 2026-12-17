# HΛW¥Λ STORE — Production Read-Only Audit

**Audit ID:** HAWYA-PROD-AUDIT-20261217 | **Date:** 2026-12-17 | **Mode:** Read-only only
**Repository:** gar7y-tech/gt-marketplace-wordpress | **Branch:** docs/hawya-store-source-of-truth-20261217

## Executive result
Production Worker and domain exist, but live commerce records do not substantiate a populated product marketplace. Products, brands, orders, variants and cart items are empty. There are 26 categories, 445 carts, 13 shipping rates and one active COD method. Worker currency is OMR while shipping-rate rows use USD. A Preview CI attempt failed at Prettier after typecheck; unit tests and final build were not reached. Browser validation remains blocked.

## 1. Cloudflare live state
Account: Garhy tech (fce0c8f95ecef52d81bccc558c0508a4).
- Worker garhy-market-store exists; custom domain store.garhy.tech is enabled and attached.
- Active deployment f49f156f-589f-4f20-bce7-de84ae5f3636 sends 100% traffic to version 186d15f0-18ec-4b73-83cc-b9c4157430be, created 2026-12-06T10:39:17Z.
- Non-secret production variables: GARHY_DEPLOYMENT_ENV=production, GT_RUNTIME_ENV=production, GT_COMMERCE_CURRENCY=OMR, GT_PUBLIC_SITE_URL=https://store.garhy.tech, NODE_ENV=production.
- Binding names include SUPABASE_SERVICE_ROLE_KEY and RESEND_API_KEY as secret bindings. Values were not fetched.
- Workers Builds connects gar7y-tech/gt-marketplace-wordpress, main, root /apps/storefront, build pnpm run ci, deploy pnpm exec wrangler deploy --keep-vars; Preview deploy command pnpm exec wrangler preview.
- Build path include is apps/storefront/**. A Preview record exists for this documentation branch.

## 2. Supabase live state
Project GARHY Platform, ref uogjtebmwlholssfejnm, eu-central-1, ACTIVE_HEALTHY, PostgreSQL 17.11. Migration listing returned an empty array; this means the migration ledger reports no recorded migrations through the connector, not that the schema is absent.

| Table | Exact rows |
|---|---:|
| commerce_products | 0 |
| commerce_brands | 0 |
| commerce_categories | 26 |
| commerce_product_variants | 0 |
| commerce_orders | 0 |
| commerce_order_items | 0 |
| commerce_carts | 445 |
| commerce_cart_items | 0 |
| commerce_shipping_rates | 13 |
| commerce_payment_methods | 1 |
| commerce_admins | 0 |

All 26 categories are active, but differ from the 33-key frontend taxonomy. Sole active payment method is COD; no online gateway was verified. All 13 shipping rates use USD. Worker runtime uses OMR. Observed shipping rows include Egypt free delivery and Gulf free-shipping thresholds / standard rates in USD; commercial validity was not owner-verified.

## 3. RLS and grants
All 13 commerce tables have RLS enabled. commerce_audit_log, brands, cart_items, carts, categories, order_items, orders, payment_methods, products and shipping_rates also have FORCE ROW LEVEL SECURITY; commerce_admins, inventory_ledger and product_variants have RLS enabled but not FORCE.
Ten public policies apply to customer_profiles, hana_ai_plans, hana_ai_reports, hana_ai_subscriptions, hana_ai_usage_monthly and islamic_app_state. None target a commerce table. anon and authenticated roles have broad table-level grants across commerce tables. RLS without matching policies blocks their ordinary row access; privileged server-side service-role access bypasses RLS. Review server-only boundary and least-privilege grants. No grants or policies were changed.

## 4. Build/test evidence
### Failed Preview build
Build 85fbdb3f-9a2b-42fd-b335-bf2f0236284f:
- Dependency install succeeded (Node 24.24.0, pnpm 10.28.0).
- pnpm run assets completed.
- pnpm run typecheck completed (Vite development build and tsc --noEmit).
- pnpm run lint:ci failed: Prettier check reported formatting problems in five existing files: src/components/commerce/mobile-reference-results.tsx, src/components/home/hero.tsx, src/gt-surface-system.css, src/lib/commerce/category-visuals.ts, src/routes/catalog.$category.tsx.
- ESLint, unit tests and final pnpm run build were not reached.

### Current documentation branch Preview build
Build 5220734c-c208-41ef-b37b-563b6744863a was explicitly queued against exact head SHA 1ddb69862da65c9256afab8da2934b92c723deaf with Preview deploy command only. Final status: FAIL (stopped 2026-12-17T07:42:02Z). The same Prettier check failed on the same five source files after dependency installation and typecheck. Unit tests and final build were not reached. This exact-SHA Preview build did not deploy a Preview version. This is not a production deployment.

### Historical successful build
Build 16488120-d2c6-4542-8d49-cef30b74478b completed successfully and deployed 2026-12-06 for commit 4ad551eaf20c571521b09680075568501255ab39. This is historical, not validation of current head.

GitHub Actions returned startup_failure with no jobs for the documentation SHA. The deployment runbook says Cloudflare Workers Builds is authoritative CI/CD and storefront-specific GitHub Actions workflows were removed.

## 5. Browser verification limitations
Browser connector could not list tabs because no originating connected browser context was available. Web fetcher could not access https://store.garhy.tech/ or the Worker Preview host. HTTP status, rendered UI, hydration, console/network errors, deep links, RTL/LTR and responsive behavior are NOT_VERIFIED.

## 6. Risk register
1. BLOCKER — Empty catalog: confirm approved product source/import plan; do not fabricate products.
2. BLOCKER — Currency mismatch: Worker OMR vs shipping USD. Owner must approve settlement and shipping currency before aligning database, server, UI and order snapshots.
3. BLOCKER — Taxonomy mismatch: 33 frontend keys vs 26 active DB categories. Approve mapping before data changes.
4. HIGH — No commerce RLS policies: verify server-only privileged functions, authorization and least-privilege grants; review FORCE RLS on remaining three tables.
5. BLOCKER — No completed order evidence: orders/order items and cart items are empty; validate checkout only with isolated Preview/staging fixtures.
6. HIGH — CI formatting gate: review and format the five listed files on a dedicated source branch, then rerun exact-SHA CI; do not weaken lint checks.
7. BLOCKED — Browser QA: connect an originating browser session or approved browser path, then test every route/control.

## 7. Safety and scope
All Supabase queries and Cloudflare inspections were read-only. No SQL writes, migrations, product seeding, checkout transactions, payment attempts, secret-value reads, DNS changes, Worker settings changes or Production deployments were performed. Preview build request used the Preview build endpoint and exact documentation commit only.

## 8. Evidence quality
Cloudflare and Supabase metadata retrieved live on 2026-12-17. Counts came from SQL count(*) queries. RLS/policy facts came from PostgreSQL catalogs pg_class, pg_policies and information_schema.role_table_grants. Build results came from Cloudflare Workers Builds API/logs. Browser behavior remains unverified.
