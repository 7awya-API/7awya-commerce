# HΛW¥Λ STORE — Photo Background Implementation Execution Record

**Date:** 2026-12-17  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Branch:** `docs/hawya-store-source-of-truth-20261217`  
**Scope:** Real photographic backgrounds for storefront hero banners, campaign tiles and category cards across responsive layouts. Existing product-card imagery is explicitly out of scope and must remain unchanged.

## Execution result

**Status: NOT RELEASED — asset acquisition and visual implementation remain blocked.**

This record distinguishes verified repository inspection from work that has not been performed. No production files were changed in this execution. No image files were downloaded, optimized, uploaded, or committed. No storefront build, lint, tests, browser render, or responsive visual verification was run. The existing product imagery has therefore not been modified.

## Verified source inspection

The following source files were fetched from the branch above:

| File | Verified finding |
|---|---|
| `apps/storefront/src/components/home/hero.tsx` | Desktop hero already accepts a published `visual.imageUrl`; otherwise it falls back to `gt-surface-aurora`. The two desktop side cards currently have no photographic backgrounds. |
| `apps/storefront/src/components/home/mobile-reference-home.tsx` | Mobile hero rotates through three CSS surface classes. Category visuals are mapped through `CATEGORY_VISUAL_ASSETS`. Campaign tiles are generated from catalog data. |
| `apps/storefront/src/lib/commerce/category-visuals.ts` | 33 category visual keys currently map to SVG assets in `/assets/category-scenes/`. Several category slugs intentionally share a visual key. |
| `apps/storefront/src/routes/catalog.$category.tsx` | Desktop category hero uses a CSS custom property pointing to the category SVG scene; mobile category results render through a separate component. |
| `apps/storefront/src/components/commerce/mobile-reference-results.tsx` | The mobile category experience has a separate hero/visual rendering path and must be updated independently. |
| `apps/storefront/src/styles.css` | Warm HΛW¥Λ tokens exist. The broader surface-system cascade has not been fully traced in a browser. |
| `docs/hawya-store/MASTER_BRAND_AND_SOURCE_PACKAGE.md` | The canonical brand/source reference documents identity constraints and unresolved asset/category reconciliation. |

## Required implementation contract

1. Use manually curated photographs from a source whose license and image-specific provenance can be recorded. Pexels is the preferred initial source; do not bulk-scrape or redistribute a stock-photo library.
2. For every committed image, record the original source page, photographer/creator, asset identifier where available, license URL, retrieval date, intended component/category, and any usage caveat in an asset manifest.
3. Store optimized derivatives in a dedicated storefront asset directory. Use WebP as the baseline; use AVIF only if the existing build and runtime pipeline demonstrably support it.
4. Generate responsive widths based on actual rendered component sizes and device-pixel-ratio requirements. Candidate widths are 480, 768, 1200 and 1600 px; final widths and crops must be determined from the actual layout, not treated as universal device dimensions.
5. Use art-directed crops for desktop and mobile where the composition requires them. Do not stretch one crop across unrelated aspect ratios.
6. Use responsive image delivery (`srcset`/`sizes` or the project's established image component), explicit dimensions/aspect ratio, lazy loading below the fold, and high fetch priority only for the actual LCP hero image.
7. Keep headings, buttons, labels and logos as live interface elements over the image. Do not bake text or logos into photographs. Use an accessible overlay and verify text contrast in both themes.
8. Keep the approved HΛW¥Λ STORE name, logos, colors and product imagery unchanged. Do not silently reconcile conflicting logo implementations or globally remove the legacy surface stylesheet.
9. Do not assign the same generic image to unrelated categories. Reconcile the 33 source keys against the currently active catalog taxonomy before completing the mapping.
10. Verify RTL Arabic and LTR English, dark and light themes, keyboard focus, reduced motion, no horizontal overflow, and the required viewport widths: 1440, 1024, 768, 430, 390 and 320 px.

## Asset and licensing gate

Pexels' photo search pages are available at:

- https://www.pexels.com/search/ecommerce/
- https://www.pexels.com/search/electronics%20shopping/
- https://www.pexels.com/search/products/
- https://www.pexels.com/search/commerce/

These are discovery pages, not proof that any specific image has been selected or cleared. No image-specific asset URL, photographer attribution, or download record was established in this execution. Consequently, no stock image is included in the repository and no image license is asserted for a nonexistent asset.

## Performance acceptance criteria

The implementation is not accepted until each final asset is visually inspected at its intended crop and the build confirms the responsive sources resolve correctly. Record actual byte sizes and dimensions in the asset manifest. Test for layout shift, broken requests, over-compression artifacts, and image payloads that are disproportionate to the rendered area. Do not claim a Lighthouse score or performance improvement without a measured run.

## Outstanding work before completion

- Complete visual inspection of the full mobile home and mobile category rendering paths and their CSS selectors.
- Select and verify image-specific licenses and source attribution for every banner/category background.
- Reconcile the 33 source visual keys with the active catalog categories; do not invent missing category matches.
- Download only the selected source images manually, create responsive crops/derivatives, and record checksums and byte sizes.
- Implement desktop hero, mobile hero, campaign tiles, desktop category hero and mobile category hero backgrounds without touching product image sources.
- Run formatting, lint, typecheck, unit tests and production build.
- Run responsive browser verification and inspect the resulting storefront before marking the work complete.

## Safety boundary

This work remains on the documentation branch. No merge to `main`, production deployment, paid image generation, paid CDN operation, or paid asset service is authorized by this record.
