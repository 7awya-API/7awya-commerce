# HΛW¥A STORE — Routes and Pages

**ID:** HAWYA-ROUTES-001 | **Version:** 1.0.0 | **Evidence date:** 2026-12-17  
**Status:** Route modules discovered in source; full route crawl and browser testing are pending.

## 1. Navigation contract
Every visible actionable card, product, category, menu item, icon and CTA must have a meaningful action and the correct independent destination. Where a page destination is expected, do not substitute an anchor scroll or unrelated in-page content swap. Confirm exact URL, auth policy, data source, failure states and browser history.

A route file proves a route definition exists, not that the service, loader or every page control is operational in Production.

## 2. Shopper routes discovered
| URL pattern | Source module |
|---|---|
| / | routes/index.tsx |
| /catalog/ | routes/catalog.index.tsx |
| /catalog/$category | routes/catalog.$category.tsx |
| /catalog/$category/$subcategory | routes/catalog.$category.$subcategory.tsx |
| /product/$slug | routes/product.$slug.tsx |
| /search | routes/search.tsx |
| /cart | routes/cart.tsx |
| /checkout | routes/checkout.tsx |
| /wishlist | routes/wishlist.tsx |
| /contact | routes/contact.tsx |
| /policies/$page | routes/policies.$page.tsx |
| /auth | routes/auth.tsx |
| /otp | routes/otp.tsx |
| /forgot-password | routes/forgot-password.tsx |
| /reset-password | routes/reset-password.tsx |

## 3. Customer account modules
Located under routes/_authenticated:
- account.tsx — account layout
- account.index.tsx — account overview
- account.profile.tsx — profile
- account.orders.tsx — order list
- account.orders.$id.tsx — order detail
- account.addresses.tsx — addresses
- account.settings.tsx — settings
- account.security.tsx — security
- account.notifications.tsx — notifications
- account.recently-viewed.tsx — recently viewed
- account.coupons.tsx — coupons
- account.rewards.tsx — rewards
- account.wallet.tsx — wallet

Nested route URLs must be confirmed from the generated TanStack route tree; do not guess the exact prefix from filenames.

## 4. Admin modules
Located under routes/_authenticated:
- admin.tsx, admin.index.tsx
- admin.products.tsx, admin.categories.tsx, admin.brands.tsx
- admin.orders.tsx, admin.customers.tsx
- admin.analytics.tsx, admin.flash-deals.tsx
- admin.integrations.tsx, admin.notifications.tsx, admin.settings.tsx

These are privileged/admin surfaces, not public shopper pages. Verify auth and authorization in the runtime.

## 5. Technical/metadata and legacy routes
- /favicon.ico
- /favicon-96.png
- /apple-touch-icon.png
- /og.png
- A rebranding route module /rebranding/ma-store-to-garhy-tech also appears in source discovery. Treat it as legacy/rebranding and do not link it as a normal shopper destination without review.

## 6. Policies
apps/storefront/src/lib/content/store-policies.ts defines the supported dynamic policy slugs:
- shipping
- returns
- faq
- terms
- privacy

The source last-updated value is 2026-11-18. This is a code value, not independent legal review.

## 7. Future-only inventory
docs/product/PAGE_INVENTORY.md explicitly identifies itself as planning scope, not implemented functionality. Future ideas include vendor storefront/profile, advanced search, flash-deals, sponsored products, comparison, reviews, help/about/accessibility, order tracking, payment retry, returns/refunds, expanded customer account functions, vendor management and marketplace administration.

Do not report these as delivered unless an implemented route, component, data contract, permissions and successful runtime evidence are present.

## 8. Discovery limits
A code search returned 48 route-module files, including customer routes, account/admin modules, auth layouts, metadata routes and a rebranding module. This is a module discovery count, not 48 verified public pages.

Not yet verified:
- generated route tree and exact authenticated child URLs;
- direct URL refresh/404 behavior;
- every button/card/icon link destination;
- cross-route back/forward behavior;
- actual data and authorization on live routes;
- external links and form submission behavior.

## 9. Interaction matrix required for full coverage
Record one row per interactive element with: stable identifier, route, source file/component, expected action, exact URL/API destination, auth requirements, data source, loading/empty/error/success/disabled states, locale, viewport, tested SHA and evidence. Every visible control must be verified functional or be explicitly non-interactive; do not leave inert controls styled as buttons.

## 10. Sources
apps/storefront/src/routes; apps/storefront/src/lib/content/store-policies.ts; apps/storefront/src/lib/brand.ts; docs/product/PAGE_INVENTORY.md; apps/storefront/tests/gt-premium-surface.test.mjs.
