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


---

# 13. Evidence-grade asset register (repository snapshot)

**Inventory method:** GitHub recursive Git tree API at commit `1704778cd5709bed7a8e1cff7517df99aa45cf3d`, tree `01fce7266ec924364991eadef3e02ac1488ef27a`, branch `docs/hawya-store-source-of-truth-20261217`. The tree returned `truncated=false`, 1,050 entries. This is a repository-tracked public asset census, not a census of externally hosted CMS/CDN media or runtime-generated assets.

**Tracked public files:** 54. **Category scene SVGs:** 33. **Font files detected by filename extension (woff/woff2/ttf/otf):** 0 in the tracked repository snapshot. Fonts are declared as CSS stacks, not evidenced as bundled font binaries. Git blob SHA below is Git's object identifier (SHA-1 format), NOT SHA-256 and not a claim of independent cryptographic asset attestation.

| Repository path | Bytes | Git blob SHA |
|---|---:|---|
| `apps/storefront/public/avatars/gt-cyber.svg` | 857 | `d2a78c066d8f8bd06aeb9a1839e902b6bdbfe049` |
| `apps/storefront/public/avatars/gt-lumen.svg` | 910 | `aa4986290ed203f5e8f2ecf06bfef7f295e25587` |
| `apps/storefront/public/avatars/gt-nova.svg` | 839 | `cadba9ef290cb0f4517ba36b76f681bdf58fb6f5` |
| `apps/storefront/public/avatars/gt-orbit.svg` | 765 | `075d37d64d817efc5c7250ffec299131a0e2b3d0` |
| `apps/storefront/public/avatars/gt-pulse.svg` | 703 | `827000a5dcd6b25ec508c9542ad530335b51535a` |
| `apps/storefront/public/category-scenes/agricultural-machinery.svg` | 3716 | `7e18322b0648c568b8660332fb2a7ab4c69560a9` |
| `apps/storefront/public/category-scenes/agricultural-pesticides.svg` | 3670 | `7d02ac3f5210908eac3ed00773ffa833350e7172` |
| `apps/storefront/public/category-scenes/agriculture.svg` | 3416 | `62289065964408a1ea4460ec6e78ffabbe5d06f5` |
| `apps/storefront/public/category-scenes/apparel.svg` | 3209 | `ca66b4d440fafa5da5fd330701e415df2d056771` |
| `apps/storefront/public/category-scenes/appliances.svg` | 3973 | `9113aabcf7f775e0d4b7296f1185e595849779c1` |
| `apps/storefront/public/category-scenes/audio.svg` | 3532 | `58b457ae33453c6092e8f7f7eaa3331fde9a5323` |
| `apps/storefront/public/category-scenes/auto-parts.svg` | 3407 | `82e17f0103ada89b6d2eab8bafd3eadaae12ed9d` |
| `apps/storefront/public/category-scenes/automotive.svg` | 3528 | `532d09232d00563a2734049cab92b2b6e8145ad4` |
| `apps/storefront/public/category-scenes/beauty.svg` | 3420 | `85e592313afc26014d1792d77475f369e164b3ef` |
| `apps/storefront/public/category-scenes/books.svg` | 3338 | `f6d2cca17cde516376709e36f147a419e606f069` |
| `apps/storefront/public/category-scenes/camera.svg` | 3463 | `12b28b4f02243a2e97f07f9683b2e29770c8d5c0` |
| `apps/storefront/public/category-scenes/computers.svg` | 3363 | `f8d9738ae4562fbca17e2e5f1ff9d955bffb8067` |
| `apps/storefront/public/category-scenes/fashion.svg` | 3437 | `e32eac248037c93cda65546ebac8704a3d7c56f5` |
| `apps/storefront/public/category-scenes/gaming.svg` | 3498 | `17d245ba969f5e41d6e3edd797ee5202ee159964` |
| `apps/storefront/public/category-scenes/grocery.svg` | 3434 | `fee56efa82b812b1611470c2824ba8034fa45293` |
| `apps/storefront/public/category-scenes/home.svg` | 3598 | `6c7f128239809df5528f4fa281c6d02c8c4a6cf2` |
| `apps/storefront/public/category-scenes/irrigation.svg` | 3474 | `b2597f26be96af320142f12cc1f5c386f5b902e3` |
| `apps/storefront/public/category-scenes/kids.svg` | 3560 | `3564954028ef6e3cba628f62e99fa254961da944` |
| `apps/storefront/public/category-scenes/kitchen.svg` | 3491 | `d16207501a41930987a92664264d4ca12201d66e` |
| `apps/storefront/public/category-scenes/local.svg` | 3304 | `2441fe059642282f50275329a6b56aef35635171` |
| `apps/storefront/public/category-scenes/office.svg` | 3317 | `4e525c10a132ef542cc780eb49a16aaf782a9632` |
| `apps/storefront/public/category-scenes/perfumes.svg` | 3573 | `38f74b3944ada629ac48ce9a2e0ea938ba7c05e0` |
| `apps/storefront/public/category-scenes/phones.svg` | 3629 | `dd2519f3679a851a2059730d96a0570cf781e505` |
| `apps/storefront/public/category-scenes/screens.svg` | 3288 | `23fd06996856fb309178b8c11187375c255a8332` |
| `apps/storefront/public/category-scenes/shoes.svg` | 3549 | `dd397162142b25c566dead6c48f568f1fb097beb` |
| `apps/storefront/public/category-scenes/sports.svg` | 3402 | `c7e74cecb149ca040b9833bf057a240e439df991` |
| `apps/storefront/public/category-scenes/tablets.svg` | 3275 | `1fe9b9e316da2a478dee68a54c752ef436d123b4` |
| `apps/storefront/public/category-scenes/tools.svg` | 3294 | `766ada8d9739c26330022aad90d44d2e275961dd` |
| `apps/storefront/public/category-scenes/toys.svg` | 4156 | `23311458b636bf3c2901fa7e4846e5ff01212160` |
| `apps/storefront/public/category-scenes/travel.svg` | 3388 | `e29337fc885339939dda455959282892ae1d5f16` |
| `apps/storefront/public/category-scenes/watches.svg` | 3490 | `eb3a3e9216c770c72e0c229f99d272d644f44442` |
| `apps/storefront/public/category-scenes/wearables.svg` | 3564 | `45628e4a2dfee04bb9c7c0d94516e78646edd0d0` |
| `apps/storefront/public/category-scenes/world.svg` | 3468 | `78709bc2731714e74254e14d90ac0b86896b76dc` |
| `apps/storefront/public/garhy-primary-brand.webp` | 15512 | `23cb66bd69c3b6b939a2ceb6128fb66a3ca6419b` |
| `apps/storefront/public/gt-brand.css` | 7207 | `0cc9b543b6a1a3a78540c3e2d3bda307fbab03b1` |
| `apps/storefront/public/hana-ai-nav-96.svg` | 5240 | `79491637bda4d0aed0936b35ce712b0e72e532f3` |
| `apps/storefront/public/hana-ai-nav.svg` | 16133 | `6989a37e71558f5f4aae1e5faf99ef0061bb5cce` |
| `apps/storefront/public/hana-ai.webp` | 15510 | `8c9da308d9044cf38f8efa449e8bed6a4ca798f6` |
| `apps/storefront/public/hawiya-wordmark.svg` | 834 | `c356c9d276a091a80fbfe38af348e7bba917d302` |
| `apps/storefront/public/platform-hub.css` | 3469 | `e284b75d9c00f7ba1a227742d9fe814cfdd2a45d` |
| `apps/storefront/public/brand/hawiya-symbol.svg` | 239 | `5768853dd73bb01a6959bcd43e6ebb7bcb403cc0` |
| `apps/storefront/public/favicon.ico` | 19013 | `207e83e17276fd69d69e1e2fc28b65a5296cae67` |
| `apps/storefront/public/manifest.webmanifest` | 725 | `e4e85c332bf4d876f7a606845b3421c1537eb400` |
| `apps/storefront/public/platform-invite-index.html` | 1775 | `c2216506e9f9773540dbd7a05196efb2351d8175` |
| `apps/storefront/public/platform-work-gt-marketplace.html` | 1669 | `76cea9b00d54c9c59ab4e3527350b885041b4232` |
| `apps/storefront/public/platform-work-index.html` | 2142 | `dd622edcd1aea353d54edf2eaee08c67706d963b` |
| `apps/storefront/public/platform-work-mostafa-amira-2026.html` | 1788 | `b206b958d3e59c45314f8e2ee54e83bd73ff8ee1` |
| `apps/storefront/public/robots.txt` | 180 | `7dec15b457ee2fa372e29274e31c4feff48bd787` |
| `apps/storefront/public/sitemap.xml` | 1189 | `45c978ee93c2341d33f42dc69811e80272c56763` |

## 13.1 Category key → exact artwork mapping

Source of truth: `apps/storefront/src/lib/commerce/category-visuals.ts`; category key source: `apps/storefront/src/lib/commerce/market-experience.ts`. Both were read from the same reference branch.

| Category key | Exact asset path |
|---|---|
| phones | `/assets/category-scenes/phones.svg` |
| computers | `/assets/category-scenes/computers.svg` |
| tablets | `/assets/category-scenes/tablets.svg` |
| tv | `/assets/category-scenes/screens.svg` |
| gaming | `/assets/category-scenes/gaming.svg` |
| audio | `/assets/category-scenes/audio.svg` |
| cameras | `/assets/category-scenes/camera.svg` |
| wearables | `/assets/category-scenes/wearables.svg` |
| appliances | `/assets/category-scenes/appliances.svg` |
| kitchen | `/assets/category-scenes/kitchen.svg` |
| home | `/assets/category-scenes/home.svg` |
| fashion | `/assets/category-scenes/fashion.svg` |
| shoes | `/assets/category-scenes/shoes.svg` |
| beauty | `/assets/category-scenes/beauty.svg` |
| perfumes | `/assets/category-scenes/perfumes.svg` |
| watches | `/assets/category-scenes/watches.svg` |
| grocery | `/assets/category-scenes/grocery.svg` |
| baby | `/assets/category-scenes/kids.svg` |
| toys | `/assets/category-scenes/toys.svg` |
| sports | `/assets/category-scenes/sports.svg` |
| agriculturalSeeds | `/assets/category-scenes/agriculture.svg` |
| agriculturalPesticides | `/assets/category-scenes/agricultural-pesticides.svg` |
| agriculturalMachinery | `/assets/category-scenes/agricultural-machinery.svg` |
| irrigationEquipment | `/assets/category-scenes/irrigation.svg` |
| automotive | `/assets/category-scenes/automotive.svg` |
| automotiveParts | `/assets/category-scenes/auto-parts.svg` |
| tools | `/assets/category-scenes/tools.svg` |
| office | `/assets/category-scenes/office.svg` |
| books | `/assets/category-scenes/books.svg` |
| travel | `/assets/category-scenes/travel.svg` |
| apparelManufacturing | `/assets/category-scenes/apparel.svg` |
| localProducts | `/assets/category-scenes/local.svg` |
| internationalProducts | `/assets/category-scenes/world.svg` |

## 13.2 Source conflicts that prevent falsely declaring the visual identity final

These are observed source-level inconsistencies, not aesthetic opinions:

1. **Three separate logo implementations exist.** `public/brand/hawiya-symbol.svg` is a simple white H on orange. `src/components/common/brand-mark.tsx` draws a different HGT monogram with a dark GT band. `public/assets/hawiya-wordmark.svg` is a separate 560×150 gradient text wordmark; the React `BrandWordmark` component instead emits a 260×44 currentColor wordmark. These are not pixel-identical implementations. The source does not establish which combination is the single owner-approved master lockup.
2. **The living masthead departs from the warm palette.** `src/components/brand/living-masthead.tsx` contains hard-coded navy `#050b1a` / blue-black scene values alongside orange. This conflicts with the stated orange/white/black/warm-neutral shopper palette and needs an explicit owner decision or scoped correction.
3. **The stylesheet token cascade has not been fully resolved.** `src/styles.css` declares HEX light/dark tokens; `public/assets/gt-brand.css` separately overrides many variables using OKLCH. `src/gt-surface-system.css` was previously reported by CI as a Prettier failure and contains legacy token aliases. The exact runtime import order and computed styles have not been browser-verified.
4. **Font availability is not established.** CSS declares Plus Jakarta Sans, Inter and Tajawal stacks, but the repository tree contains no WOFF/WOFF2/TTF/OTF files. No license, subset, weight, network source or actual rendered font proof has been captured. System fallback may be used depending on device.
5. **Raster asset pixels are not visually certified by this inventory.** The repository tree records exact file size and Git blob SHA for WEBP/ICO, while embedded route handlers contain base64 PNG/ICO bytes. Image decoding, dimensions, alpha profile, color profile and visual comparison against the approved master are still pending.
6. **File path presence is not runtime use.** A tracked asset can be unused, superseded, or unreachable. Runtime reference graph, public URL status, caching headers and CDN delivery are not established for every asset.

## 13.3 Logo source previews

Primary H symbol:
![Source HΛW¥Λ symbol](../../apps/storefront/public/brand/hawiya-symbol.svg)

Standalone wordmark:
![Source HΛW¥Λ wordmark](../../apps/storefront/public/assets/hawiya-wordmark.svg)

Category artwork examples:
![Phones category artwork](../../apps/storefront/public/assets/category-scenes/phones.svg)
![Agriculture category artwork](../../apps/storefront/public/assets/category-scenes/agriculture.svg)

## 13.4 Evidence required to close the asset register

- Compute SHA-256 for every tracked public asset from a checked-out exact commit; retain Git blob SHA separately.
- Decode every SVG, WEBP, ICO and embedded base64 image; record dimensions, viewBox, color profile/alpha and render previews.
- Compare all logo variants and obtain one explicit owner-approved primary symbol + wordmark lockup; preserve historical alternatives as deprecated, never silently delete.
- Resolve the navy masthead palette deviation and stylesheet import/cascade from actual runtime evidence.
- Identify font provenance and licenses; bundle approved font files or explicitly approve system-font fallback.
- Build asset-to-component/page usage map and verify every asset's production URL, content type, cache headers and responsive behavior.
- Verify external image/CDN/CMS assets separately; repository tree cannot reveal those.
- Record owner sign-off, evidence links, exact commit and date before marking brand identity FINAL/APPROVED.

**Current disposition:** repository public asset inventory is enumerated (54 tracked files, including 33 category SVGs); identity is source-documented but **NOT YET OWNER-APPROVED AS A SINGLE FINAL LOCKUP**. The discrepancies above must be resolved and browser-rendered before the word “final” is defensible.


## 13.5 Critical identity conflict audit — 2026-12-17

This section records a focused re-read of the exact source files on `docs/hawya-store-source-of-truth-20261217`. It is an evidence audit, not an owner sign-off and not a production change.

### Logo variants: exact source comparison

| Variant | Source | Source geometry / construction | What the source proves | Disposition |
|---|---|---|---|---|
| H symbol | `apps/storefront/public/brand/hawiya-symbol.svg` | `viewBox="0 0 120 120"`; orange rounded rectangle `#f26a21`; white H path; accessible label HΛW¥Λ STORE | A simple H symbol exists as a standalone SVG. Git blob SHA: `5768853dd73bb01a6959bcd43e6ebb7bcb403cc0`. | Candidate symbol only; owner approval of master lockup is not evidenced. |
| HGT monogram | `apps/storefront/src/components/common/brand-mark.tsx` → `BrandMark` | Same 120×120 coordinate space; orange field; white H; dark lower GT band with white G/T paths | A materially different HGT mark is rendered inline by React. Git blob SHA: `448ac07d67f7c5357959e530b874045f9061255f`. | Conflicting implementation; do not silently treat as identical to the H symbol. |
| SVG wordmark | `apps/storefront/public/assets/hawiya-wordmark.svg` | `viewBox="0 0 560 150"`; SVG text; white/warm/orange gradients; Segoe UI/Tahoma/system-ui | A separate gradient wordmark exists; rendered glyph metrics depend on installed fonts. Git blob SHA: `c356c9d276a091a80fbfe38af348e7bba917d302`. | Candidate wordmark; visual parity across platforms not proven. |
| React wordmark | `BrandWordmark` in `brand-mark.tsx` | `viewBox="0 0 260 44"`; one currentColor text line; system-ui/Segoe UI/Arial | A second, materially different wordmark implementation exists in application code. | Conflicting implementation; color and rendered typography depend on context/runtime. |

**Conclusion:** there is no source-backed basis to select one canonical combined symbol + wordmark lockup. The two symbol treatments are not equivalent, and the two wordmarks differ in proportions, layout and color behavior. A master lockup cannot be approved by repository inspection alone. Owner decision is a hard gate.

### Palette deviation: scope and evidence

- `src/styles.css` documents the shopper theme tokens and describes the HΛW¥Λ identity as orange, white and black/warm neutrals.
- `src/gt-surface-system.css` defines a distinct blue/navy surface vocabulary (including `#07162d`, `#0a2f70`, `#1769e0`, `#67d5ff`) and applies blue-toned gradients to selectors including `[data-global-commerce-header]`, `[data-reference-mobile-home]`, `.gt-surface-aurora`, `.gt-desktop-masthead`, `.gt-mobile-masthead` and `[data-home-auto-hero]`.
- `living-masthead.tsx` is not simply a navy implementation: its inspected inline CSS uses warm near-black `#050b1a` / `#050403` with orange and warm highlights. It is a dark warm campaign treatment, distinct from the broader blue GT surface tokens.
- `public/assets/gt-brand.css` is another token layer. The actual import order, selector precedence and computed styles for real shopper routes have not been established in a browser.

**Conclusion:** the blue GT surface system is a verified source-level deviation from the documented warm shopper palette. Whether it is an intentional separate campaign/system skin or an unwanted shopper-brand conflict remains an owner/product decision. Do not globally replace its tokens before tracing usage and obtaining that decision.

### Typography: evidence boundary

The inspected `src/styles.css` declares:
- Display: Plus Jakarta Sans, Tajawal, system-ui, sans-serif.
- Body: Inter, Tajawal, system-ui, sans-serif.
- Arabic: Tajawal, Inter, sans-serif.

The logo SVG declares Segoe UI, Tahoma and system-ui; the React wordmark declares system-ui, -apple-system, Segoe UI and Arial. The inspected repository inventory has no tracked WOFF/WOFF2/TTF/OTF font binaries. This proves only that no such font binaries were present in that tracked inventory; it does not prove whether a runtime stylesheet, operating system or external provider supplies fonts. Actual font loading, rendered fallback, weight coverage, Arabic shaping and licensing remain NOT_VERIFIED.

### Decision register

| Decision | Evidence status | Required closure |
|---|---|---|
| Master symbol | OPEN — multiple implementations | Owner selects one exact source asset/implementation. |
| Master wordmark | OPEN — two distinct implementations | Owner selects one exact wordmark and confirms its pairing with the symbol. |
| Blue/navy surface system | OPEN — source-level deviation verified | Owner/product confirms separate skin or authorizes scoped warm-palette alignment. |
| Font family and delivery | OPEN — CSS declarations only | Verify runtime font requests and licenses; approve bundled fonts or explicit system fallback. |
| CSS cascade | NOT_VERIFIED | Trace stylesheet imports and inspect computed styles on shopper routes in a real browser. |

**No asset, source component, CSS token, deployment or Production setting was modified as part of this audit.** The only change made by this section is documentation. Do not mark the identity FINAL/APPROVED until the owner decisions above and the technical verification gates in §13.4 are closed.
