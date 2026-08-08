# Phase 04 — Homepage and Merchandising Foundation

## Objective

Replace the temporary coming-soon front page with an original, production-oriented storefront homepage for GARHY TECH — GT Marketplace. The page must introduce the marketplace, expose real WooCommerce categories and products, provide reusable merchandising components, support CMS-controlled editorial content, and remain truthful when catalog, brand, vendor, promotion, or media data is unavailable.

## Architecture boundary

- WordPress block templates own page composition.
- The theme renders the homepage through the scoped `[gt_marketplace_homepage_foundation]` shortcode.
- WooCommerce remains authoritative for product names, images, categories, prices, sale state, ratings, stock, visibility, product URLs, add-to-cart URLs, sales ordering, and publication state.
- The theme may calculate presentation-only values such as discount percentage from WooCommerce prices.
- Editorial hero text, development notice, and promotional cards are managed through WordPress theme settings.
- A static front page may add editor-managed block content without duplicating product or price data.
- Brand and vendor discovery use supported taxonomies or explicit integration filters; no fake entities are created.
- No independent catalog, promotion, inventory, pricing, seller, recommendation, or advertising database is introduced.

## Required implementation

1. Responsive premium hero with original GARHY TECH / GT Marketplace visual language.
2. CMS-editable hero copy, actions, development notice, and two promotional cards.
3. Explicit sponsored labeling whenever a promotional card is marked as sponsored.
4. Truthful platform facts for languages, commerce source, and development status.
5. Value strip describing architecture and experience readiness without unavailable operational promises.
6. Dynamic top-level category discovery from `product_cat`.
7. WooCommerce category thumbnails with deterministic initial-letter fallback.
8. Daily deals based on WooCommerce `on_sale` products.
9. Featured products based on WooCommerce featured state, without behavioral personalization.
10. Best sellers based on WooCommerce popularity ordering.
11. New arrivals based on publication date.
12. Reusable product cards with image, category, title, rating state, stock state, price HTML, sale percentage, and correct product action.
13. AJAX-compatible add-to-cart classes and data attributes for supported products.
14. Product-detail fallback for products that cannot use AJAX add-to-cart.
15. Responsive product rails with keyboard-focusable scrolling regions and accessible controls.
16. RTL- and LTR-aware rail movement and directional icons.
17. Daily merchandising refresh timer with a filterable timestamp.
18. Image-loading skeleton state that clears on image load or failure.
19. Brand discovery foundation for supported WooCommerce brand taxonomies.
20. Vendor discovery foundation for supported vendor taxonomies or normalized integration data.
21. Explicit empty, unavailable, and error states for every dynamic collection.
22. Mobile layout at 390px and 320px without horizontal page overflow.
23. Reduced-motion and increased-contrast compatibility.
24. English translation catalog for every new user-facing Arabic source string.

## Loading, empty, and error states

- Product, category, brand, and vendor media use a real skeleton while lazy images load.
- Missing media uses a deterministic initial-letter or icon fallback.
- Empty categories explain that cards appear after published categories and products exist.
- Empty merchandising collections explain that they are generated from matching WooCommerce products.
- Missing WooCommerce displays an unavailable state instead of a fatal error or fake catalog.
- Product-query exceptions display an error state and fire `gt_marketplace_homepage_product_query_error` for diagnostics.
- Missing brand or vendor integrations display truthful unavailable states.
- Invalid countdown configuration hides the timer instead of displaying an incorrect value.
- Development-notice dismissal persists for the browser session only.

## Performance rules

- Product collections are bounded to eight products each.
- Top-level category discovery is bounded to ten categories.
- Brand and vendor collections are bounded to eight records each.
- Category children are not queried on the homepage.
- Images use lazy loading and asynchronous decoding.
- Homepage CSS and JavaScript load only on the front page.
- No frontend API request is required to render the initial homepage.
- No large hero image or external asset is introduced.

## Accessibility rules

- One visible `h1` identifies the homepage.
- Every merchandising section has a unique labelled heading.
- Product rails are keyboard focusable and expose descriptive labels.
- Rail and dismiss controls meet the 44 CSS pixel target.
- Product image links are removed from the tab order to avoid duplicate adjacent links.
- Rating text is exposed through an accessible label.
- Countdown changes use a polite live region.
- Sponsored promotional content is labelled in visible text.
- Focus appearance remains visible in high-contrast and keyboard-only navigation.
- Decorative hero and promotion artwork is hidden from assistive technology.

## Prohibited scope

- behavioral recommendations, customer personalization, or tracking profiles;
- functional wishlist, comparison, notifications, or recently viewed products;
- fabricated seller identities, seller verification, commissions, or vendor dashboards;
- checkout, payment, tax, shipping, delivery promises, or returns workflows;
- an independent campaign scheduler, coupon engine, or sale database;
- search suggestions, autocomplete, analytics, voice, or image search;
- fabricated ratings, stock, scarcity, deadlines, products, prices, brands, vendors, or sponsorships;
- generated or modified official logo assets;
- protected competitor layouts, copy, brand systems, or media.

## Acceptance criteria

- `front-page.html` renders the global header, one main landmark, the Phase 04 homepage, and global footer.
- Hero content and URLs are escaped, filterable, and editable from WordPress.
- No WooCommerce dependency can cause a fatal error during theme bootstrap.
- Product categories and collections come only from WooCommerce.
- Product, category, brand, and vendor collections are bounded.
- Sale percentage never exceeds 99% and is not shown for invalid prices.
- Variable products calculate their displayed percentage from active minimum prices.
- Product actions come from the product object.
- Empty, unavailable, and error states are visually distinct and truthful.
- Desktop rail controls update their disabled state after scrolling and resizing.
- Mobile rails use native horizontal scrolling and scroll snapping.
- Sponsored cards always expose a visible sponsorship label.
- No placeholder brand or vendor is displayed as a real marketplace entity.
- Arabic RTL and English LTR render without mirrored official marks.
- No horizontal page overflow exists at 320 CSS pixels.
- Repository, PHP, JavaScript, formatting, TypeScript, domain, and security checks pass.
- Runtime browser checks remain explicitly pending when Docker and wp-env are unavailable.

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
- empty and populated WooCommerce catalogs;
- simple and variable products;
- products with and without images, ratings, stock, and sale prices;
- no-sale, featured, best-selling, and new-arrival collection states;
- supported and unavailable brand/vendor integrations;
- sponsored and non-sponsored promotion cards;
- keyboard rail controls and native mobile scrolling;
- RTL and LTR rail direction;
- image skeleton removal on load and error;
- countdown expiry and invalid timestamp handling;
- development-notice dismissal;
- reduced-motion and increased-contrast modes;
- AJAX add-to-cart and cart-fragment refresh;
- official logo rendering after binary asset commit.

## Stop condition

Stop after Phase 04. Do not implement customer accounts, wishlist, search intelligence, product-detail redesign, checkout, payment, shipping, seller tooling, marketplace administration, behavioral personalization, or multi-country commercial rules in this branch.
