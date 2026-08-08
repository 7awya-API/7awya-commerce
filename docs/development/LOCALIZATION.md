# Localization and Bidirectional UI Standard

## Locale ownership

WordPress owns the active locale and document direction. The theme and plugin must read `determine_locale()` and `is_rtl()`; they must not force a production locale from presentation code.

Default product intent:

- Arabic is the primary storefront language.
- English is the secondary language.
- Country, currency, tax, shipping, and policy configuration are separate from language selection.

## Implementation rules

1. Every customer-facing PHP string must use the relevant WordPress translation function and the correct text domain.
2. Use CSS logical properties: `margin-inline`, `padding-inline`, `inset-inline`, `border-inline`, `text-align: start`, and `text-align: end`.
3. Do not mirror logos, product imagery, payment marks, numbers, media controls, maps, or content whose direction is intrinsic.
4. Mirror only directional navigation icons when their meaning changes with reading direction.
5. Email addresses, URLs, telephone numbers, SKUs, card suffixes, tracking IDs, and numeric technical values must remain LTR inside RTL layouts.
6. Components must tolerate text expansion of at least 35% without clipping or overlap.
7. Avoid fixed heights for translated text containers.
8. Use locale-aware number, date, and currency formatting at the server boundary.
9. Arabic search normalization and transliteration are search-domain concerns and must not be implemented as UI-only substitutions.
10. Accessibility names and validation messages must be translated with the visible interface.

## CSS classes

The theme adds:

- `gt-direction-rtl` or `gt-direction-ltr`;
- `gt-locale-<normalized-locale>`;
- `gt-force-ltr` for intrinsically LTR values;
- `gt-directional-icon` for icons that may mirror;
- `gt-no-mirror` for protected brand and media assets.

## Translation workflow

- Source strings remain in code using `gt-marketplace-theme` or `gt-marketplace-core`.
- POT files are generated and reviewed before release.
- Arabic copy receives human linguistic review; literal machine translation is not release-ready.
- Legal, payment, refund, seller, and compliance content requires market-specific professional review.

## Required validation

- Arabic desktop, tablet, and mobile rendering;
- English desktop, tablet, and mobile rendering;
- keyboard-only navigation in both directions;
- screen-reader landmarks and accessible names;
- long product names, long seller names, and mixed Arabic/English strings;
- prices, currencies, dates, phone numbers, SKUs, and tracking identifiers;
- no horizontal overflow at 320 CSS pixels;
- no mirrored official logo.
