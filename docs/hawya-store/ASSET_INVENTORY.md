# HΛW¥A STORE — Asset Inventory

**ID:** HAWYA-ASSETS-001 | **Version:** 1.0.0 | **Evidence date:** 2026-12-17  
**Status:** Core identity assets confirmed from source; complete repository and live asset census pending.

## 1. Confirmed assets
| Asset | Path | Source properties | Status |
|---|---|---|---|
| Store symbol | apps/storefront/public/brand/hawiya-symbol.svg | SVG viewBox 120×120; orange rounded square, white H mark, accessible label | VERIFIED_FROM_SOURCE |
| Wordmark | apps/storefront/public/assets/hawiya-wordmark.svg | SVG viewBox 560×150; HΛW¥Λ and STORE with warm gradient | VERIFIED_FROM_SOURCE |
| React brand mark | apps/storefront/src/components/common/brand-mark.tsx | Shared inline SVG component(s) | VERIFIED_FROM_SOURCE |
| Favicon | apps/storefront/src/routes/favicon[.]ico.ts | Route with embedded image data; comment describes 16/32/48 variants | BINARY RESPONSE NOT VERIFIED |
| 96 px favicon | apps/storefront/src/routes/favicon-96[.]png.ts | Route with embedded image data; comment describes 96×96 | BINARY RESPONSE NOT VERIFIED |
| Apple touch icon | apps/storefront/src/routes/apple-touch-icon[.]png.ts | Route with embedded image data; comment describes 180×180 | BINARY RESPONSE NOT VERIFIED |
| Social preview | apps/storefront/src/routes/og[.]png.ts | Route with embedded image data; comment describes 1200×630 | BINARY RESPONSE NOT VERIFIED |

The comments and source files were inspected; actual HTTP response dimensions, content type, cache headers and production delivery remain unverified.

## 2. Category artwork
- taxonomy source: apps/storefront/src/lib/commerce/market-experience.ts
- visual mapping: apps/storefront/src/lib/commerce/category-visuals.ts
- image directory: apps/storefront/public/assets/category-scenes/
- source test expects a unique SVG scene for each of 33 categories and HΛW¥Λ orange.

Full directory count, image dimensions, checksums, orphaned assets and runtime reference counts have not been generated.

## 3. Visual CSS
- apps/storefront/src/styles.css — base theme, typography and semantic tokens.
- apps/storefront/public/assets/gt-brand.css — later-loaded HΛW¥Λ warm identity overrides.
- apps/storefront/src/gt-surface-system.css — coded surfaces, gradients, visual effects and legacy tokens requiring cascade verification.

## 4. Fonts
CSS declares Plus Jakarta Sans, Inter and Tajawal. Actual files, formats, subsets, weights, licenses and loaded browser resources were not inventoried. Do not add external font dependencies without reviewing network policy and existing local files.

## 5. Historical image references
The user's file library contains HΛW¥A-related concept/screenshots such as gaming showcase, electronics interface and dark storefront design. They are not automatically canonical production assets. Do not copy or mark them approved without matching them to current source and owner approval.

## 6. Required complete asset audit
Enumerate all files under storefront public/source and shared packages; calculate SHA-256; inspect raster dimensions and SVG viewBox; inspect font metadata/licensing; find source references and unused files; inventory remote dependencies; verify alt text, responsive delivery, cache headers and Production responses; classify immutable approved brand assets separately from replaceable content.

## 7. Sources
apps/storefront/public/brand/hawiya-symbol.svg; apps/storefront/public/assets/hawiya-wordmark.svg; apps/storefront/src/components/common/brand-mark.tsx; icon/social route modules; market-experience.ts; category-visuals.ts; gt-premium-surface.test.mjs.
