# HΛW¥A STORE — Technical Architecture

**ID:** HAWYA-ARCH-001 | **Version:** 1.0.0 | **Evidence date:** 2026-12-17  
**Status:** Source-derived architecture; live service configuration unverified.

## 1. Storefront stack
The app in apps/storefront uses TanStack Start/Router, React 19, TypeScript, Tailwind CSS v4, Vite and i18next/react-i18next. The deployment runbook documents Cloudflare's Vite integration and Workers runtime. The app supports Arabic RTL and English LTR.

## 2. Native commerce boundary
Documented target/current code flow:
Customer browser → TanStack Start storefront → validated server functions → server-only native commerce module → Supabase REST/RPC → PostgreSQL commerce schema.

The server/database own catalog, categories, brands, prices, inventory, carts, shipping, payment eligibility, checkout, orders, immutable order item snapshots and audit events. The browser must never receive SUPABASE_SERVICE_ROLE_KEY and must not directly write privileged commerce tables.

## 3. Security invariants
- Keep privileged credentials server-only; never use VITE_ for service-role secrets.
- Enforce RLS and database grants on commerce tables.
- Hash opaque cart tokens before persistence.
- Reject mixed-currency carts.
- Revalidate stock and create orders transactionally.
- Enforce checkout idempotency.
- Keep QA fixture mode outside Production.
- Payment gateways stay disabled until a reviewed server adapter provides authorization, callback/webhook signature verification, idempotency and reconciliation.
- Production readiness is read-only and fails closed when critical catalog/payment/shipping configuration is missing.

These are project requirements and code contracts. Actual Production enforcement was not checked.

## 4. Documented Workers deployment
deploy/cloudflare-storefront-builds.md specifies:
- Worker: garhy-market-store
- Hostname: store.garhy.tech
- Repository: gar7y-tech/gt-marketplace-wordpress
- Branch: main
- Root: apps/storefront
- Build: pnpm run ci
- Deploy: pnpm exec wrangler deploy --keep-vars
- Preview: pnpm exec wrangler preview
- Node: 24
- pnpm: 10.28.0

Cloudflare Workers Builds is documented as the storefront CI/CD runner. GitHub is source/review. Current Cloudflare account settings, Worker existence, domain attachment, secrets and deployment SHA are NOT_VERIFIED until directly inspected.

## 5. Preview isolation
The runbook defines Preview fixture mode via GT_COMMERCE_FIXTURE_MODE=1. Preview must not use Production service-role credentials or production database bindings, mutate live inventory, create real orders or invoke real payments. Preview pages must remain noindex. Never weaken these safeguards for a test.

## 6. Migration history
GitHub PR #73, “feat: replace WooCommerce runtime with GARHY native commerce,” is recorded as merged on 2026-09-05 into release/garhy-production-reconciliation-20260904. Its description says additive migrations were committed but not applied to Production because database administrative authentication failed. Current production migration state remains NOT_VERIFIED.

Before any production migration: verify project identity and migration ledger read-only; review SQL and rollback; obtain explicit approval; apply only through the approved process; then validate schema, RLS, grants and health. A Git commit is never evidence that a migration was applied.

## 7. Stale/conflicting documents
- apps/storefront/README.md says WooCommerce is the commerce source of truth, conflicting with native catalog code and PR #73.
- docs/architecture/HEADLESS_STOREFRONT_INTEGRATION.md describes Vercel/garhy.ai, conflicting with Workers runbook.
- Root README describes Cloudflare but also identifies garhy.ai as official domain; runbook lists store.garhy.tech.
- Root README still calls PR #73 a Draft workstream although GitHub records it merged.
- AGENTS.md describes GARHY Market as product identity while shopper-facing brand.ts says HΛW¥Λ STORE.

These files require controlled reconciliation. Do not silently edit governance, branding or DNS assumptions.

## 8. Service inventory requiring direct inspection
Cloudflare Workers/Workers Builds; DNS and registrar; Supabase project, migrations, RLS and grants; email/notifications; FX service; payments; shipping; authentication; monitoring; logs; backup and restore. Never put secret values or customer PII in this reference.

## 9. Sources
apps/storefront/package.json; apps/storefront/src/lib/api/catalog.functions.ts; apps/storefront/src/lib/commerce/native-commerce.server.ts; apps/storefront/wrangler.jsonc; deploy/cloudflare-storefront-builds.md; docs/architecture/HEADLESS_STOREFRONT_INTEGRATION.md; AGENTS.md; root README; GitHub PR #73.


## 10. Live Production infrastructure audit — 2026-12-17
Cloudflare confirms Worker garhy-market-store and enabled custom domain store.garhy.tech. Active deployment f49f156f-589f-4f20-bce7-de84ae5f3636 sends 100% to version 186d15f0-18ec-4b73-83cc-b9c4157430be (2026-12-06). Workers Builds connects gar7y-tech/gt-marketplace-wordpress, main, root /apps/storefront, build pnpm run ci and deploy pnpm exec wrangler deploy --keep-vars; Preview deploy command is pnpm exec wrangler preview. Non-secret runtime variables confirm production mode, OMR and https://store.garhy.tech. Secret values were not retrieved.
Supabase uogjtebmwlholssfejnm is ACTIVE_HEALTHY, but migration listing is empty despite existing commerce tables. All commerce tables have RLS enabled; no commerce-specific policies exist among ten public policies. anon/authenticated have table-level grants, but RLS without policies blocks ordinary row access. Keep privileged service-role access server-only and review least-privilege grants. Details in PRODUCTION_READ_ONLY_AUDIT.md.
This verifies configuration, not public HTTP response or route rendering. Browser connector and public web fetch were unavailable for the production and preview URLs.
