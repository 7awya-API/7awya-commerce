# HΛW¥Λ STORE — Master Source of Truth

**ID:** HAWYA-SOT-001 | **Version:** 1.0.0 | **Date:** 2026-12-17  
**Repository:** gar7y-tech/gt-marketplace-wordpress  
**Baseline:** main at b6df37c2a67ec72c0feb5ccb98296b13265b74b6  
**Status:** Evidence-based initial baseline. This is not a production-readiness certificate.

## 1. Purpose and scope
This document is the navigation hub for the HΛW¥Λ STORE source reference. It distinguishes current code, historical decisions, plans, proposed improvements and facts that still require live verification. It covers the shopper storefront, brand, routes, catalog, technical architecture, asset inventory, roadmap and QA.

A separate repository, gar7y-tech/hawya-portal, is a payment/receipt portal using Cloudflare Workers, D1, R2 and Turnstile. It is not the customer-facing HΛW¥Λ STORE storefront. Do not combine its code, brand or infrastructure with the store unless an explicit integration is approved.

## 2. Evidence status vocabulary
Use these labels in every future project report:
- VERIFIED_FROM_SOURCE — confirmed in a named source file or repository metadata; this does not mean verified in Production.
- CURRENT_CODE — present in the inspected source revision.
- APPROVED_IN_CODE — described by source/tests as an approved invariant.
- HISTORICAL — describes a previous migration or release state.
- STALE_OR_CONFLICTING — contradicted by newer code or other documentation.
- PLANNED — future inventory only; not proof of implementation.
- PROPOSED — recommendation awaiting approval.
- NOT_VERIFIED — requires runtime, service, browser, database or owner evidence.
- BLOCKED — cannot safely proceed until a stated dependency or decision is resolved.

Every important claim must include a source path, revision or date, and status. A README statement is not automatically more authoritative than newer executable code.

## 3. Brand identity
The shopper-facing source of truth in apps/storefront/src/lib/brand.ts defines:
- STORE_NAME: HΛW¥Λ
- STORE_DISPLAY_NAME: HΛW¥Λ STORE
- STORE_PUBLISHER: GΛ₹H¥ TΞCH
- STORE_BYLINE: ₿¥ GΛ₹H¥ TΞCH
- ASSISTANT_NAME: HANA Market

The same file lists retired store names. The shopper-facing premium-surface tests require HΛW¥Λ branding and prohibit the retired GARHY TECH co-brand in specified customer surfaces. Keep the store brand and operator/legal identity distinct. Do not normalize the spelling, alter the glyphs, redraw the logo or add corporate co-branding to customer surfaces without explicit approval.

## 4. Verified code baseline
- The shopper storefront code is in apps/storefront.
- File-based route modules exist for home, catalog, category, subcategory, product, search, cart, checkout, wishlist, contact, policies, authentication and nested account/admin screens.
- The catalog API in apps/storefront/src/lib/api/catalog.functions.ts dynamically imports the native commerce server module.
- The native commerce code contains server-side catalog, cart, shipping, payment-method and checkout operations.
- Arabic RTL and English LTR are required.
- The source-defined core brand palette is warm orange, white and black; see BRAND_VISUAL_IDENTITY.md and DESIGN_SYSTEM.md.
- The product/category visual test contract expects 33 canonical categories and a distinct SVG scene for each.
- The actual Production catalog records, counts, stock and real customer orders were not queried.

## 5. Current technical direction and release safety
The root README and native commerce source describe a TanStack storefront → server-side native commerce boundary → PostgreSQL/Supabase flow. Privileged credentials must remain server-only. The browser must not directly perform privileged commerce writes or receive a service-role secret.

The deployment runbook documents Cloudflare Workers Builds, Worker garhy-market-store, hostname store.garhy.tech, production branch main, app root apps/storefront, build pnpm run ci and deploy pnpm exec wrangler deploy --keep-vars. These are documented settings, not independently verified live Cloudflare configuration.

PR #73 is recorded by GitHub as merged on 2026-09-05. Its description says native database migrations were committed but not applied to Production at that time because database administrative authentication failed. A merge or committed migration is not proof of a Production schema change. Current migration state remains NOT_VERIFIED.

## 6. Conflicts requiring reconciliation
| Topic | Evidence | Treatment |
|---|---|---|
| Store identity | brand.ts and shopper tests use HΛW¥Λ STORE; AGENTS.md and root README call the product GARHY Market / GT Marketplace. | Keep shopper UI HΛW¥Λ STORE. Reconcile internal governance and legal/operator wording with the owner. |
| Commerce source | Current catalog API imports native-commerce.server.ts; PR #73 records native commerce migration. | apps/storefront/README.md still calls WooCommerce authoritative and is stale/conflicting. Do not add WooCommerce runtime dependencies. |
| Hosting | deploy/cloudflare-storefront-builds.md specifies Cloudflare Workers and store.garhy.tech; architecture notes describe Vercel/garhy.ai. | Cloudflare runbook is the documented operational reference; live state must be inspected. |
| Domain | Runbook lists store.garhy.tech; domain registry lists hawya.store as unknown/pending. | Do not claim hawya.store is registered or canonical until registrar/DNS evidence is inspected. |
| PR status | GitHub PR #73 metadata says merged; root README still calls it a Draft workstream. | Root README status is stale; Production DB cutover remains a separate question. |
| Currency | Root README/policies describe USD settlement; Workers runbook config lists OMR. | Confirm live environment and database currency before making commercial claims. |

Do not silently resolve these conflicts or rewrite AGENTS.md as part of documentation work.

## 7. Roadmap
1. Resolve canonical domain, internal product name, operator disclosures and active deployment/commerce authority.
2. Inventory every route, interactive element, code asset, font, image and integration.
3. Inspect Cloudflare and Supabase read-only state; verify schema, migrations, RLS, catalog, prices, stock, shipping and eligible payment methods.
4. Crawl every route and test every visible link, card, control and icon at all supported viewport sizes and both locales.
5. Run static, type, unit, browser, accessibility, security, performance and build gates on an exact SHA.
6. Promote only after exact-SHA Preview evidence, rollback readiness and explicit owner approval.
7. Maintain monitoring, periodic restore tests and this source reference after each meaningful phase.

See DEVELOPMENT_ROADMAP.md for phase exit evidence.

## 8. Source documents
- BRAND_VISUAL_IDENTITY.md
- DESIGN_SYSTEM.md
- ROUTES_AND_PAGES.md
- PRODUCT_CATALOG_SPEC.md
- TECHNICAL_ARCHITECTURE.md
- DEVELOPMENT_ROADMAP.md
- QA_AND_ACCEPTANCE.md
- ASSET_INVENTORY.md

## 9. Evidence limitations
This is a focused source/architecture/brand/route documentation review, not a complete repository audit. The following were not checked: live browser rendering; current Worker deployment and Cloudflare account values; DNS ownership; live Supabase schema and migration ledger; Production catalog/customer/order data; actual checkout/payment/shipping; every element destination; test execution; accessibility/performance metrics; and complete binary asset checksums.

## 10. Maintenance contract
After each development phase, update affected source documents on the same task branch. Record date, SHA, source path, classification, test commands/results, skips and blockers. Keep stale history visible with a replacement pointer. Phase reports must be in Arabic. Never claim 100% coverage unless the full expected inventory has been enumerated and every item has evidence. 100% is a target, not a guarantee.

## 11. Change log
| Date | Version | Change |
|---|---|---|
| 2026-12-17 | 1.0.0 | Created evidence-based initial reference set; recorded known identity, architecture, domain and currency conflicts. |

**Owner decisions required:** canonical store domain; internal product naming and operator disclosure; active architecture document; live Cloudflare Worker state; current Production Supabase migration/catalog state.


## 12. Live read-only environment audit — 2026-12-17
Live Cloudflare and Supabase APIs were inspected read-only. Detailed evidence is in PRODUCTION_READ_ONLY_AUDIT.md.
- Supabase project GARHY Platform (uogjtebmwlholssfejnm, eu-central-1) is ACTIVE_HEALTHY; migration listing returned zero recorded migrations although commerce tables exist.
- Exact commerce counts: products 0, brands 0, categories 26, variants 0, orders 0, order items 0, carts 445, cart items 0, shipping rates 13, payment methods 1, commerce admins 0.
- All 13 commerce tables have RLS enabled. Ten public policies exist but none target commerce tables. anon/authenticated have table-level grants; RLS without matching policies blocks their ordinary row access. Privileged server service-role access bypasses RLS. Review server boundary and least-privilege grants.
- The only active payment method is COD. All 13 shipping rows use USD, while the live Worker runtime uses OMR. This is a material checkout blocker.
- Cloudflare Worker garhy-market-store exists; store.garhy.tech is enabled. Deployment f49f156f-589f-4f20-bce7-de84ae5f3636 sends 100% to version 186d15f0-18ec-4b73-83cc-b9c4157430be, created 2026-12-06.
- Worker non-secret variables confirm production mode, OMR currency and https://store.garhy.tech. Secret values were not read.
- Preview CI failed at Prettier check on five existing source files after typecheck completed; tests and final build were not reached. A separate Preview-only build for exact docs head 1ddb69862da65c9256afab8da2934b92c723deaf was queued; see audit report for final status.
- GitHub Actions returned startup_failure with no jobs. Repository runbook says Cloudflare Workers Builds is authoritative CI/CD.
- Browser connector lacked originating browser context; web fetcher could not access production or preview URLs. Live UI/route testing remains NOT_VERIFIED.
The earlier evidence-limitations section is superseded only for these specific verified items. Full route/control crawl, complete asset census, penetration checks and accessibility/performance measurement remain NOT_VERIFIED.
