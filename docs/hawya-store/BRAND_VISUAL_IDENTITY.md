# HΛW¥Λ STORE — Brand Visual Identity

**ID:** HAWYA-BRAND-001 | **Version:** 1.0.0 | **Evidence date:** 2026-12-17  
**Status:** Source-derived identity; full live rendering and owner approval outside code are not independently verified.

## 1. Brand hierarchy
The application constants in apps/storefront/src/lib/brand.ts define the display brand as HΛW¥Λ STORE, short name HΛW¥Λ, assistant HANA Market, publisher GΛ₹H¥ TΞCH and byline ₿¥ GΛ₹H¥ TΞCH.

Shopper-facing source and tests separate the HΛW¥Λ STORE brand from the operating/publisher identity. Tests explicitly prevent a retired GARHY TECH co-brand in specified shopper-facing category, footer and marketplace surfaces. Preserve this distinction. Use operator identity only where legally or operationally appropriate, not as an unapproved second shopper brand.

The exact brand glyphs matter: preserve the Greek capital lambda Λ and yen sign ¥. Do not substitute ASCII lookalikes or change spelling.

## 2. Core palette — source-defined

### Light theme
| Usage | Value |
|---|---|
| Primary brand orange, brand, ring | #f26a21 |
| Foreground / near-black | #171310 |
| White background and cards | #ffffff |
| Warm secondary | #f5f1ed |
| Muted surface | #f5f3f1 |
| Muted text | #6c625b |
| Soft orange tint | #fff0e5 |
| Accent text | #9e3e0c |
| Border, input and hairline | #e9e2dc |
| Conversion/action orange | #e85d16 |
| Warm dark neutral | #29221e |
| Warm highlight | #f7a16e / #ffb17f |

### Dark theme
| Usage | Value |
|---|---|
| Background | #11100f |
| Foreground | #fffaf6 |
| Card/popover | #1b1816 |
| Primary/brand/ring/conversion | #ff8a45 |
| Primary foreground | #1a100a |
| Secondary/muted | #29231f |
| Muted foreground | #c2b5aa |
| Accent/brand-soft | #38251a |
| Surface | #151210 |
| Elevated surface | #211b17 |
| Hairline | translucent white, around 10–11% |

Sources: apps/storefront/src/styles.css and apps/storefront/public/assets/gt-brand.css. Review both because stylesheet load order and overrides affect the computed result.

## 3. Token aliases and scoped exceptions
Some token names are historical compatibility names, not literal design direction:
- gold maps to HΛW¥Λ orange;
- luxury-purple is a warm dark neutral in the base theme;
- cyan-accent is a warm highlight;
- HANA-specific UI has separately scoped accent styling.

apps/storefront/src/gt-surface-system.css still contains legacy blue-oriented variables. The source tests assert the warm identity for specific shopper surfaces, but the full cascade and every rendered component have not been browser-verified. Do not mass-replace every legacy token without tracing usage and testing all surfaces.

## 4. Mark and wordmark assets
Symbol: apps/storefront/public/brand/hawiya-symbol.svg
- SVG viewBox 0 0 120 120.
- Orange rounded-square background (#f26a21).
- White geometric H mark.
- Accessible label HΛW¥Λ STORE.

Wordmark: apps/storefront/public/assets/hawiya-wordmark.svg
- SVG viewBox 0 0 560 150.
- HΛW¥Λ text uses white → warm highlight → orange gradient.
- STORE line uses warm white-to-orange gradient.
- Font declarations: Segoe UI, Tahoma, system-ui.
- Font size, weight and letter spacing are embedded in the SVG.

The wordmark is SVG text, so exact glyph rendering depends on platform fonts. Inspect Android, iOS and desktop rendering before asserting universal glyph consistency. Do not distort, redraw, crop or recolor approved brand geometry without explicit approval.

Other brand modules/routes:
- apps/storefront/src/components/common/brand-mark.tsx
- apps/storefront/src/routes/favicon[.]ico.ts
- apps/storefront/src/routes/favicon-96[.]png.ts
- apps/storefront/src/routes/apple-touch-icon[.]png.ts
- apps/storefront/src/routes/og[.]png.ts

Route comments describe intended icon dimensions; actual response bytes and Production headers have not been checked in this baseline.

## 5. Visual language observed in code
- Strong geometric brand mark with rounded UI surfaces.
- Orange emphasis on primary actions, selected states, category illustrations and highlights.
- White/warm neutral surfaces for light theme; warm near-black surfaces for dark theme.
- SVG-based category scenes.
- Responsive home hero, category cards, product cards and product rails.
- Optional glass effects with fallback and reduced-transparency behavior.
- Motion on selected hero/rail surfaces with reduced-motion handling in tested areas.

These are observed implementation patterns, not permission to invent a different brand system.

## 6. Category identity
apps/storefront/src/lib/commerce/market-experience.ts defines 33 category keys and Arabic/English labels. Source tests expect a distinct SVG scene per key in apps/storefront/public/assets/category-scenes and verify the orange identity. Mapping source: apps/storefront/src/lib/commerce/category-visuals.ts. Full asset count/checksum audit is pending.

## 7. Prohibited regressions
- Do not replace HΛW¥Λ STORE with GARHY Market, GT Marketplace, GARHY Store or other retired names.
- Do not expose retired co-branding in shopper-facing surfaces where tests prohibit it.
- Do not introduce old blue accents in the approved HΛW¥Λ customer identity.
- Do not redraw or distort approved logo assets.
- Do not mirror the logo in RTL.
- Do not fabricate promotional, stock, delivery, trust or review claims.

## 8. Acceptance checklist
- [ ] Exact store spelling and glyphs across titles and shopper surfaces.
- [ ] Symbol and wordmark match source assets with no distortion.
- [ ] Light and dark themes retain approved warm palette.
- [ ] Full cascade and component hard-coded colors audited.
- [ ] No retired names in UI, metadata, email or announcements.
- [ ] Operator identity only in approved legal/operational contexts.
- [ ] RTL/LTR, contrast, reduced motion and focus verified in browser.
- [ ] Favicon, touch icon and social preview return correct production assets.
