# HΛW¥Λ STORE — Complete Brand, Visual Identity & Source Reference

**Document ID:** HAWYA-MASTER-PACK-001  
**Version:** 1.0.0  
**Evidence date:** 2026-12-17  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Reference branch:** `docs/hawya-store-source-of-truth-20261217`  
**Status:** Consolidated source-backed master reference. NOT a claim of complete asset census, browser approval, legal approval, or production readiness.

> **Non-negotiable rule:** Preserve the approved shopper brand exactly as `HΛW¥Λ STORE`. Do not rename, redraw, recolor, distort, replace, or co-brand approved assets without explicit owner approval. This document records source evidence and open verification work; it does not invent missing brand decisions.

---

## 1. Canonical brand identity

| Field | Source-defined value | Evidence |
|---|---|---|
| Shopper display name | **HΛW¥Λ STORE** | `apps/storefront/src/lib/brand.ts` |
| Short brand name | **HΛW¥Λ** | `apps/storefront/src/lib/brand.ts` |
| Assistant name | **HANA Market** | `apps/storefront/src/lib/brand.ts` |
| Publisher/operator identity | **GΛ₹H¥ TΞCH** | `apps/storefront/src/lib/brand.ts` |
| Operator byline | **₿¥ GΛ₹H¥ TΞCH** | `apps/storefront/src/lib/brand.ts` |

Exact glyphs are intentional: Greek capital lambda `Λ` and yen sign `¥`. Do not normalize to ASCII or substitute lookalikes.

Shopper-facing HΛW¥Λ STORE identity is distinct from the operator/publisher identity. Do not introduce GARHY TECH co-branding into shopper surfaces where source tests prohibit it. Operator identity belongs only in approved legal/operational contexts.

### Approved source logo artwork

**Primary symbol — source asset**  
![HΛW¥Λ STORE symbol](../../apps/storefront/public/brand/hawiya-symbol.svg)

Path: `apps/storefront/public/brand/hawiya-symbol.svg`  
Source properties: SVG viewBox `0 0 120 120`; orange rounded-square background `#f26a21`; white geometric H mark; accessible label HΛW¥Λ STORE.

**Wordmark — source asset**  
![HΛW¥Λ STORE wordmark](../../apps/storefront/public/assets/hawiya-wordmark.svg)

Path: `apps/storefront/public/assets/hawiya-wordmark.svg`  
Source properties: SVG viewBox `0 0 560 150`; HΛW¥Λ text uses white → warm highlight → orange gradient; STORE line uses warm white-to-orange gradient. Font declarations: Segoe UI, Tahoma, system-ui. SVG text rendering depends on platform font availability; cross-platform rendering is NOT_VERIFIED.

**Shared implementation:** `apps/storefront/src/components/common/brand-mark.tsx`.

Do not redraw the logo, distort aspect ratio, crop, mirror in RTL, or alter its geometry/colors without explicit approval.

---

## 2. Visual identity — source-defined color system

### Light theme

| Semantic role | HEX |
|---|---|
| Primary brand / brand / ring | `#f26a21` |
| Foreground / near-black | `#171310` |
| Background / cards | `#ffffff` |
| Warm secondary | `#f5f1ed` |
| Muted surface | `#f5f3f1` |
| Muted text | `#6c625b` |
| Soft orange tint | `#fff0e5` |
| Accent text | `#9e3e0c` |
| Border / input / hairline | `#e9e2dc` |
| Conversion/action orange | `#e85d16` |
| Warm dark neutral | `#29221e` |
| Warm highlights | `#f7a16e`, `#ffb17f` |

### Dark theme

| Semantic role | HEX / value |
|---|---|
| Background | `#11100f` |
| Foreground | `#fffaf6` |
| Card / popover | `#1b1816` |
| Primary / brand / ring / conversion | `#ff8a45` |
| Primary foreground | `#1a100a` |
| Secondary / muted | `#29231f` |
| Muted foreground | `#c2b5aa` |
| Accent / brand-soft | `#38251a` |
| Surface | `#151210` |
| Elevated surface | `#211b17` |
| Hairline | translucent white, approximately 10–11% |

**Authoritative implementation sources:**  
- `apps/storefront/src/styles.css`
- `apps/storefront/public/assets/gt-brand.css`
- `apps/storefront/src/gt-surface-system.css`

Review stylesheet load order, cascade and component overrides before changing tokens. The surface-system stylesheet still contains legacy blue-oriented variables; source tests assert the warm identity on selected shopper surfaces, but the entire computed cascade has not been browser-verified. Do not perform a blind global token replacement.

Historical token aliases are not literal brand direction: `gold` maps to HΛW¥Λ orange; `luxury-purple` maps to a warm dark neutral in the base theme; `cyan-accent` maps to a warm highlight. HANA-specific UI has separately scoped accent styling.

### Palette preview

| Brand orange | Warm highlight | Soft orange | Ink | White | Warm neutral |
|---|---|---|---|---|---|
| <span style="display:inline-block;width:100%;height:34px;background:#f26a21"></span> `#f26a21` | <span style="display:inline-block;width:100%;height:34px;background:#f7a16e"></span> `#f7a16e` | <span style="display:inline-block;width:100%;height:34px;background:#fff0e5;border:1px solid #e9e2dc"></span> `#fff0e5` | <span style="display:inline-block;width:100%;height:34px;background:#171310"></span> `#171310` | <span style="display:inline-block;width:100%;height:34px;background:#ffffff;border:1px solid #e9e2dc"></span> `#ffffff` | <span style="display:inline-block;width:100%;height:34px;background:#f5f1ed"></span> `#f5f1ed` |

---

## 3. Typography

Source CSS declares these font stacks:

| Role | Font stack |
|---|---|
| Display | Plus Jakarta Sans, Tajawal, system-ui, sans-serif |
| Sans / body | Inter, Tajawal, system-ui, sans-serif |
| Arabic | Tajawal, Inter, sans-serif |

Arabic headings use the Arabic font token, heavier weight and zero letter spacing. Latin display headings use the display token and tighter tracking.

**Not yet inventoried:** actual local font files, loaded weights, subsets, licenses, font metadata and browser network/font loading. Do not add a remote font dependency without reviewing existing local assets, licensing and network policy.

---

## 4. Design system and UI language

- Stack in source: TanStack Start/Router, React 19, TypeScript, Tailwind CSS v4, Lightning CSS, i18next/react-i18next, Lucide React, CSS variables, inline SVG and SVG category scenes, Vite and Cloudflare Worker integration.
- Arabic RTL is the default locale; English LTR is required.
- Use translation-ready copy and CSS logical properties.
- Orange is used for primary actions, selected states, category illustrations and highlights.
- Light theme uses white/warm neutral surfaces; dark theme uses warm near-black surfaces.
- UI uses rounded surfaces, gradients, shadows, optional glass effects with fallbacks, responsive product/category cards and SVG category artwork.
- Respect reduced-motion and reduced-transparency preferences. Do not add motion that interferes with page scrolling or critical actions.

### Responsive and interaction contracts

Repository guidance specifies an 8 px spacing system, minimum 44 px touch targets, visible keyboard focus, and no unintended horizontal overflow. Required viewport widths for visual checks:

`1440, 1024, 768, 430, 390, 320 px`.

Selected source-test geometry (not universal dimensions):
- mobile hero card: 174 px height;
- reference mobile product card: 286 px;
- mobile product media region: 170 px;
- product rail item: 448 px.

Every interactive control must have a meaningful action, accessible name, loading/empty/error/success/disabled state, responsive behavior, correct locale/direction and correct data/authorization boundary. No inert element may be styled as an active button.

Accessibility requirements: semantic controls, visible focus, keyboard support for menus/dialogs/galleries, meaningful labels and alt text, sufficient measured contrast, no color-only status, RTL-aware number/email handling, reduced motion and reduced transparency. No axe or screen-reader audit has been completed in this evidence set.

---

## 5. Category artwork and catalog visual identity

- Canonical taxonomy source: `apps/storefront/src/lib/commerce/market-experience.ts`.
- Visual mapping: `apps/storefront/src/lib/commerce/category-visuals.ts`.
- Artwork directory: `apps/storefront/public/assets/category-scenes/`.
- Source contract expects 33 canonical category keys, Arabic/English labels and a distinct SVG scene for every key, using the warm HΛW¥Λ identity.

**Important evidence gap:** full directory enumeration, count, dimensions, SVG viewBox validation, SHA-256 checksums, orphaned-file detection and runtime reference mapping have not yet been completed. Production database currently has 26 active categories while frontend source defines 33 keys; mapping is a blocker pending owner-approved reconciliation. Do not fabricate category artwork or silently map categories.

---

## 6. Asset register

| Asset group | Confirmed source path | Current evidence |
|---|---|---|
| Brand symbol | `apps/storefront/public/brand/hawiya-symbol.svg` | Source inspected |
| Wordmark | `apps/storefront/public/assets/hawiya-wordmark.svg` | Source inspected |
| Shared React brand mark | `apps/storefront/src/components/common/brand-mark.tsx` | Source inspected |
| Favicon | `apps/storefront/src/routes/favicon[.]ico.ts` | Route source found; response bytes not verified |
| 96 px favicon | `apps/storefront/src/routes/favicon-96[.]png.ts` | Route source found; response bytes not verified |
| Apple touch icon | `apps/storefront/src/routes/apple-touch-icon[.]png.ts` | Route source found; response bytes not verified |
| Social preview | `apps/storefront/src/routes/og[.]png.ts` | Route source found; response bytes not verified |
| Category scenes | `apps/storefront/public/assets/category-scenes/` | 33-scene contract; full census pending |
| Theme CSS | `apps/storefront/src/styles.css` | Source inspected |
| Brand override CSS | `apps/storefront/public/assets/gt-brand.css` | Source inspected |
| Surface system CSS | `apps/storefront/src/gt-surface-system.css` | Legacy tokens need cascade audit |
| Font files | storefront public/source and shared packages | Full file/license inventory pending |

### Asset integrity acceptance

For every asset, record: exact path, media type, dimensions/viewBox, file size, SHA-256, source owner, license/usage rights where applicable, source references, live references, locale/theme variants, alt text, responsive delivery and Production URL/headers where relevant.

Keep approved immutable brand assets separate from replaceable campaign/content imagery. Do not treat concept screenshots in the user's library as approved production assets unless matched to current source and owner-approved.

---

## 7. Store routes and page inventory

Discovered shopper route modules:

| URL pattern | Source module |
|---|---|
| `/` | `routes/index.tsx` |
| `/catalog/` | `routes/catalog.index.tsx` |
| `/catalog/$category` | `routes/catalog.$category.tsx` |
| `/catalog/$category/$subcategory` | `routes/catalog.$category.$subcategory.tsx` |
| `/product/$slug` | `routes/product.$slug.tsx` |
| `/search` | `routes/search.tsx` |
| `/cart` | `routes/cart.tsx` |
| `/checkout` | `routes/checkout.tsx` |
| `/wishlist` | `routes/wishlist.tsx` |
| `/contact` | `routes/contact.tsx` |
| `/policies/$page` | `routes/policies.$page.tsx` |
| `/auth` | `routes/auth.tsx` |
| `/otp` | `routes/otp.tsx` |
| `/forgot-password` | `routes/forgot-password.tsx` |
| `/reset-password` | `routes/reset-password.tsx` |

Authenticated customer modules discovered: account overview, profile, orders/list/detail, addresses, settings, security, notifications, recently viewed, coupons, rewards and wallet under `routes/_authenticated`.

Admin modules discovered: dashboard, products, categories, brands, orders, customers, analytics, flash deals, integrations, notifications and settings under `routes/_authenticated`. These are privileged surfaces, not public shopper pages.

Policies defined in source: `shipping`, `returns`, `faq`, `terms`, `privacy`. Source last-updated value: 2026-11-18; this is not independent legal review.

A route file proves a route definition exists, not that the page, data loader or controls work in Production. Generated authenticated route URLs, direct refresh/404 behavior, history behavior and every control destination still require browser verification.

**Navigation invariant:** every actionable product, category, card, menu item, icon and CTA must have a meaningful action and correct independent destination. Do not substitute anchor scrolling or unrelated in-page content swaps where a page destination is expected.

---

## 8. Technical architecture and production evidence

### Documented architecture

Source/runbook describes a TanStack storefront → server-side native commerce boundary → PostgreSQL/Supabase flow. Privileged credentials must remain server-only. Browser code must not perform privileged commerce writes or receive service-role secrets.

Cloudflare Workers Builds runbook specifies:
- Worker: `garhy-market-store`
- Hostname: `store.garhy.tech`
- production branch: `main`
- app root: `/apps/storefront`
- build: `pnpm run ci`
- deploy: `pnpm exec wrangler deploy --keep-vars`
- preview deploy: `pnpm exec wrangler preview`

### Live read-only audit snapshot — 2026-12-17

Supabase project `GARHY Platform`, ref `uogjtebmwlholssfejnm`, region `eu-central-1`, state `ACTIVE_HEALTHY`, PostgreSQL 17.11.

| Commerce table | Exact rows |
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

All 26 categories were active. Sole active payment method was COD; no online payment gateway was verified. All 13 shipping rates use USD while the live Worker runtime uses OMR. This is a material checkout blocker. All 13 commerce tables have RLS enabled. Ten public policies inspected did not target commerce tables. Review server-only privileged access and least-privilege grants.

Cloudflare live inspection confirmed Worker `garhy-market-store`, custom domain `store.garhy.tech` enabled, active deployment `f49f156f-589f-4f20-bce7-de84ae5f3636` sending 100% traffic to version `186d15f0-18ec-4b73-83cc-b9c4157430be`, created 2026-12-06. Non-secret variables confirmed production mode, OMR currency and `https://store.garhy.tech`. Secret values were not read.

### Build and browser status

A Preview build installed dependencies and completed assets/typecheck, then failed at Prettier in five files:
- `src/components/commerce/mobile-reference-results.tsx`
- `src/components/home/hero.tsx`
- `src/gt-surface-system.css`
- `src/lib/commerce/category-visuals.ts`
- `src/routes/catalog.$category.tsx`

ESLint, unit tests and final build were not reached in that run. A subsequent documentation-branch Preview build also failed at the same formatting gate and did not deploy a Preview version. A historical successful build from 2026-12-06 does not validate current source.

Browser rendering, hydration, HTTP response behavior, Console/Network, all route/control destinations, RTL/LTR and responsive behavior remain NOT_VERIFIED. Production and Preview URLs could not be inspected through the available browser/fetch path in that audit.

No Production SQL writes, migrations, product seeding, payment attempts, secret-value reads, DNS changes, Worker settings changes or Production deployments were performed during the audit.

---

## 9. Conflicts and owner decisions — do not silently resolve

1. **Store identity vs internal naming:** shopper source/tests use HΛW¥Λ STORE; older root docs use GARHY Market / GT Marketplace. Keep HΛW¥Λ STORE on shopper surfaces; internal naming/operator disclosure needs owner decision.
2. **Commerce authority:** current catalog API imports native commerce server module; older storefront README calls WooCommerce authoritative. Treat the older statement as stale/conflicting; do not add WooCommerce runtime dependencies without explicit architecture approval.
3. **Domain:** runbook lists `store.garhy.tech`; `hawya.store` registration/canonical status was not verified. Do not claim it is registered or canonical.
4. **Currency:** live Worker OMR vs shipping database USD. Owner must approve settlement and shipping currency before any data/configuration change.
5. **Taxonomy:** 33 frontend category keys vs 26 active database categories. Owner-approved mapping required.
6. **Payments:** only COD is active in inspected Production data; online gateway availability not verified.
7. **Migration ledger:** connector returned no recorded migrations, although commerce tables exist. Do not infer schema absence from an empty migration ledger.

---

## 10. Global quality target and evidence gates

“100%” is a coverage target, not a guarantee. It may only be reported as achieved when the complete expected inventory is enumerated and every item has reproducible evidence.

Required gates:
1. Resolve canonical domain, internal naming, operator disclosures, currency and commerce authority.
2. Enumerate every route, page, visible control, icon, asset, font, integration and external dependency.
3. Complete asset census with dimensions, hashes, source/license, reference graph and Production delivery checks.
4. Verify Supabase schema/migrations, RLS, grants, product/catalog, pricing, stock, shipping and payment configuration.
5. Crawl every route and test every link/card/control/icon at all required viewports, both locales and both themes.
6. Run type, lint, unit, integration, browser, accessibility, security, performance and final build gates on an exact commit SHA.
7. Promote only after exact-SHA Preview evidence, rollback readiness and explicit owner approval.
8. Maintain this reference after every material change.

### Coverage ledger

| Domain | Current status | Evidence still required |
|---|---|---|
| Brand naming and glyphs | VERIFIED_FROM_SOURCE | Owner/legal confirmation where applicable |
| Core symbol and wordmark | VERIFIED_FROM_SOURCE | Cross-platform rendering and owner sign-off |
| Palette tokens | VERIFIED_FROM_SOURCE | Full cascade and rendered contrast |
| Typography | PARTIAL | Font files, weights, licenses, actual loaded fonts |
| Category illustrations | PARTIAL | Complete 33-file census, hashes and reference map |
| Full asset repository | NOT_VERIFIED | Enumerate all assets and remote dependencies |
| Route modules | PARTIAL | Generated route tree, live crawl and direct refresh |
| Every interactive destination | NOT_VERIFIED | Element-level interaction matrix and browser evidence |
| Production DB / Worker | READ-ONLY AUDITED | Resolve currency, taxonomy, RLS and checkout blockers |
| Build / tests | BLOCKED | Fix formatting without weakening gates; rerun full CI |
| Browser QA | NOT_VERIFIED | Browser session and reproducible screenshots/logs |
| Accessibility / performance | NOT_VERIFIED | Measured audits and reports |

---

## 11. Source document index

This consolidated file is the navigation point. The detailed source references remain independently maintained:

- [Master Source of Truth](HAWYA_STORE_MASTER_SOURCE_OF_TRUTH.md)
- [Brand Visual Identity](BRAND_VISUAL_IDENTITY.md)
- [Design System](DESIGN_SYSTEM.md)
- [Asset Inventory](ASSET_INVENTORY.md)
- [Routes and Pages](ROUTES_AND_PAGES.md)
- [Product Catalog Specification](PRODUCT_CATALOG_SPEC.md)
- [Technical Architecture](TECHNICAL_ARCHITECTURE.md)
- [Development Roadmap](DEVELOPMENT_ROADMAP.md)
- [QA and Acceptance](QA_AND_ACCEPTANCE.md)
- [Production Read-only Audit](PRODUCTION_READ_ONLY_AUDIT.md)

## 12. Maintenance and change control

Every material update must record date, version, exact source revision/SHA, source paths, evidence classification, test commands/results, skipped tests and blockers. Preserve historical evidence with a replacement pointer. Keep reports in Arabic. Do not overwrite approved assets or alter Production configuration as part of documentation maintenance.

**Release state:** This reference consolidates confirmed source identity and the 2026-12-17 read-only audit. It is not a final production sign-off. The asset census, browser verification, full interaction matrix, complete accessibility/performance checks and blocker resolution remain outstanding.
