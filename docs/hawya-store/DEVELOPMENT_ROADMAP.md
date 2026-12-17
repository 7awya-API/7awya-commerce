# HΛW¥A STORE — Development Roadmap

**ID:** HAWYA-ROADMAP-001 | **Version:** 1.0.0 | **Date:** 2026-12-17  
**Status:** Evidence-based baseline plan; no delivery estimate implied.

## 1. Historical context
The repository retains WordPress/WooCommerce theme, plugin and integration files as a rollback/history boundary. PR #73 introduced the native commerce migration workstream and was merged on 2026-09-05 into release/garhy-production-reconciliation-20260904. The PR description records additive PostgreSQL schema/RPCs, server-only access, catalog, cart, shipping, payment eligibility, checkout, stock decrement, order creation and idempotency. It also says Production migrations were not applied at that time because database administrative authentication failed.

## 2. Current baseline on 2026-12-17
The main commit reviewed for this baseline is b6df37c2a67ec72c0feb5ccb98296b13265b74b6. Shopper-facing code defines HΛW¥Λ STORE, the storefront has customer/account/admin route modules, catalog server functions use native commerce, and approved warm identity assets/tokens/tests exist. Documentation still contains identity, currency, domain, hosting and commerce-authority conflicts. Production data/services and browser behavior were not inspected.

## 3. Execution phases

### Phase 0 — Resolve project truth (BLOCKING)
Confirm canonical store domain, internal product naming, legal/operator disclosure, active commerce authority, current Worker and rollback SHA. Reconcile stale documents only after owner decisions. Exit: decisions and source hierarchy documented.

### Phase 1 — Complete source/asset inventory
Enumerate all route modules, generated URLs, visible controls, components, styles, SVG/raster images, font files, icons, integrations and external dependencies. Calculate checksums, dimensions, ownership and usage. Exit: reproducible inventory tied to an exact SHA.

### Phase 2 — Runtime and commerce truth
Inspect Cloudflare configuration and deployment, Supabase project identity, migration ledger, schema, RLS/grants, products/categories/prices/stock/currency, shipping rates and payment eligibility using approved read-only access first. Exit: evidence-backed readiness record; no Production mutation without separate approval.

### Phase 3 — Full route and interaction verification
Crawl each shopper route directly and through navigation. Build an element-to-destination matrix for every card, product, category, menu item, icon, banner, footer link and CTA. Verify independent destination routes, deep links, history, auth, loading/error/empty/success states, RTL/LTR and mobile/desktop. Exit: every visible control is verified or explicitly non-interactive.

### Phase 4 — QA, security and accessibility
Run static, type, unit, integration, browser, accessibility, privacy, security, performance and build gates on exact candidate SHA. Fix failures rather than weakening gates. Exit: exact-SHA evidence with defects and skips documented.

### Phase 5 — Controlled release
Create isolated Preview, verify noindex and data isolation, run browser QA, confirm domain/TLS/secrets/bindings/rollback, test commercial flow in staging, and obtain explicit approval before production deployment, database mutation, domain changes or gateway activation. Exit: approved release record and tested SHA.

### Phase 6 — Continuous operation
Monitor availability, errors, checkout/order integrity, data changes, brand regressions, broken routes/assets and security updates. Periodically test backup/restore and update this reference after material changes.

## 4. Future planning only
docs/product/PAGE_INVENTORY.md explicitly labels its extended page list as future planning, not implementation. Vendor management, advanced search, comparison, sponsored products, order tracking, refunds, expanded customer functions and deeper administration must remain PLANNED until source and runtime evidence confirms delivery.

## 5. Change control
Use phase-specific branches. Inspect current code before edits. Preserve approved assets. Keep data migrations additive and non-destructive until approved. Never commit directly to main unless explicitly authorized. Never force push, hide failed checks, expose secrets or claim an unrun test passed. Keep PRs Draft until required validation completes.

## 6. Arabic phase report requirements
Every phase report must state: inspected/changed scope; files; verified facts and evidence; test commands and actual outputs; exact tested SHA; skipped checks and reasons; risks and owner decisions; measured coverage with numerator/denominator; next highest-priority phase.

No false completion percentages. Do not count planned pages as implemented pages.


## 7. Live audit update — 2026-12-17
Phase 2 now has read-only evidence in PRODUCTION_READ_ONLY_AUDIT.md. Worker/domain/deployment and build configuration are confirmed. Supabase is active but migration ledger is empty; live commerce has zero products, brands, orders, variants and cart items, with 26 categories, 445 carts, 13 shipping rates and one active COD method. Worker currency is OMR while shipping rows use USD. Commerce tables have RLS enabled but no commerce-specific policies among ten public policies. These are readiness blockers, not permission to seed data or alter Production.
Phase 4 Preview CI failed Prettier on five existing files after typecheck; unit tests and final build were not reached. A separate Preview build for exact docs head SHA was queued and its final outcome must be recorded. Browser verification remains blocked by unavailable browser context and inaccessible public URL fetches. Do not promote based on an older successful deployment.
