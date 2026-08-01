# Phase 03 — Global Layout and Navigation

## Objective

Build the shared storefront shell for GARHY TECH — GT Marketplace: announcement bar, responsive desktop and mobile header, product-search entry, dynamic category navigation, original mega menu, account and cart entry points, mobile bottom navigation, market context, and global footer.

## Architecture boundary

- WordPress block templates remain responsible for page composition.
- The theme renders the global shell through narrowly scoped dynamic shortcodes.
- WooCommerce remains authoritative for shop, account, cart, currency, base country, cart count, and product categories.
- Category links are generated from `product_cat`; no catalog taxonomy is duplicated in the theme.
- Market switching is not simulated. Phase 03 displays current configuration and reserves a truthful extension point for the later multi-country engine.

## Required implementation

1. Dismissible announcement bar with session-only persistence.
2. Owner-controlled custom logo with no mirroring or generated substitute.
3. Responsive header for desktop, tablet, and mobile.
4. Accessible product-search form with empty-query error and loading feedback.
5. Dynamic top-category bar and bounded mega menu.
6. Explicit empty state when the catalog has no published categories.
7. Account and WooCommerce cart entry points.
8. Cart-count fragments compatible with AJAX add-to-cart.
9. Mobile navigation drawer with focus containment and Escape handling.
10. Read-only market context sourced from WooCommerce and WordPress locale.
11. Mobile bottom navigation with 44-pixel targets.
12. Structured global footer with shopping, support, seller, security, and legal links.
13. Arabic RTL and English LTR support using logical CSS.
14. Reduced-motion, keyboard, and high-contrast compatibility.
15. No protected competitor layout, copy, visual identity, or asset.

## Loading, empty, and error states

- Empty search submission: prevent navigation, focus the field, and announce the validation error.
- Valid search submission: expose `aria-busy` and announce loading before navigation.
- Empty category catalog: show a clear non-error state and explain that navigation is generated from WooCommerce.
- Missing WooCommerce session: cart count degrades safely to zero.
- Missing WooCommerce page configuration: links degrade to safe WordPress URLs.

## Prohibited scope

- homepage merchandising rails, hero campaigns, or CMS builder;
- search suggestions, autocomplete, synonyms, analytics, voice, or image search;
- wishlist, notifications, authentication, checkout, payments, shipping, or returns;
- real market switching, tax rules, country policies, or currency conversion;
- seller or administration dashboards;
- hard-coded product-category business rules;
- generated or modified official logo assets.

## Acceptance criteria

- all interactive controls meet or exceed 44 CSS pixels;
- keyboard focus is visible and remains contained in open drawers;
- Escape closes drawers and the mega menu;
- opening and closing controls maintain accurate `aria-expanded` and `aria-hidden` values;
- the first `main` landmark receives the skip-link target without changing content ownership;
- search validation is announced through an `aria-live` region;
- product categories come from WooCommerce and remain bounded for performance;
- cart count updates through WooCommerce fragments;
- no horizontal overflow at 320 CSS pixels;
- no official mark is mirrored in RTL;
- desktop, tablet, mobile, RTL, and LTR static rules exist;
- repository, PHP, JavaScript, formatting, TypeScript, domain, and security checks pass;
- runtime browser checks remain explicitly pending when Docker and wp-env are unavailable.

## Static validation

```bash
bash .codex/setup.sh
bash .codex/validate.sh
npm run validate
npm run lint:js
npm run format:check
npm run typecheck
composer validate-project
composer lint
composer analyse
composer test
```

## Runtime validation

```bash
npm run wp:start
npm run wp:setup
npm run wp:validate
npm run test:e2e
```

Required browser evidence:

- 1440px desktop Arabic and English;
- 768px tablet Arabic and English;
- 390px and 320px mobile Arabic and English;
- drawer focus loop, Escape close, restored trigger focus;
- mega-menu keyboard operation;
- search empty and loading states;
- empty and populated WooCommerce category states;
- cart fragment refresh;
- reduced-motion mode;
- official logo rendering after binary commit.

## Stop condition

Stop after Phase 03. Do not implement Phase 04 homepage merchandising, catalog cards, or later commerce functionality in this branch.
