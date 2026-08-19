# GARHY TECH — 10/10 Release Quality Contract

Status: **mandatory pre-production release gate**

This document defines what “10/10” means for GARHY TECH. It is intentionally binary: a category is 10/10 only when every mandatory gate in that category is proven on the same release-candidate SHA. A subjective score, a green build on another SHA, or a manually observed success does not count.

## 1. Architecture — 10/10

- One canonical implementation for each platform concern; no duplicate engines, stale compatibility copies, or conflicting owners of the same state.
- WordPress/WooCommerce, TanStack storefront, Invite, reusable packages, CI/CD, and deployment boundaries remain explicit and independently deployable.
- No production-only coupling is required to build or test the storefront.
- No accidental circular dependency or cross-layer secret exposure.
- Architecture decisions that affect deployment or security are recorded as ADRs.

## 2. Functional correctness — 10/10

- All critical user routes render without SSR or hydration errors.
- Search, catalog, product, cart, account/auth, contact, language, market/currency, GT BOT launcher, WhatsApp launcher, navigation, error boundaries, and empty-state behavior are verified.
- No fake commercial claims: ratings, reviews, seller, stock, discounts, delivery, bestseller/trending, or promotions are hidden or truth-stated unless backed by trusted data.
- No known P0/P1/P2 functional defect remains open for the release candidate.

## 3. Responsive, RTL and localization — 10/10

- Browser-level verification at 1440, 1024, 768, 430, 390, and 320 CSS pixels.
- English/LTR and Arabic/RTL both pass navigation, search, marquee, cards, dialogs, drawers, cart, account and footer flows.
- Zero horizontal page overflow at required widths.
- Logical-direction UI remains deterministic when locale changes after hydration.
- Market-specific currency/language behavior is deterministic and does not use random ordering for commercial UI.

## 4. Accessibility — 10/10

- WCAG 2.2 AA is the minimum release standard.
- Zero automated critical/serious accessibility violations on critical pages.
- Complete keyboard path for navigation, dialogs, drawers, search, forms and floating actions.
- Visible focus states and correct accessible names/roles/states.
- Motion that runs longer than five seconds has a user-operable pause/stop mechanism where WCAG requires it.
- `prefers-reduced-motion` is respected without making core functionality unavailable.

## 5. Performance — 10/10

- No oversized-bundle warning is hidden by an artificially inflated warning threshold.
- Initial-route JavaScript is continuously budgeted in CI; optional features and heavy third-party clients are lazy-loaded when they are not required for first paint.
- Production-like mobile Lighthouse/field-equivalent targets: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 under the documented test profile.
- Critical images have explicit dimensions and appropriate loading priority.
- Static immutable assets use content hashes and long-lived immutable caching where the deployment platform controls them.
- Personalized/dynamic responses never become shared-cache hits.

## 6. Security — 10/10

- Zero known Critical or High security findings accepted without a documented, time-bounded exception.
- Secrets never appear in repository content, browser bundles, logs, artifacts, or client-readable environment variables unless explicitly public by design.
- Security headers, CSP, HSTS, frame protection, content-type protection, referrer policy and permissions policy are verified in the correct environment.
- GT BOT guest/auth/scope/rate-limit/prompt-extraction protections pass.
- WordPress REST and bridge boundaries preserve authentication, nonce/same-origin checks, HMAC/replay/freshness protections and fail-safe limits where applicable.
- Dependency and static security analysis pass on the release SHA.

## 7. Privacy and data integrity — 10/10

- No customer identity, cart/order dump, token, credential or protected backend context is unnecessarily sent to AI or third-party services.
- Public preview data is synthetic/explicitly labeled or truthfully empty.
- Authentication and cart/session failures fail closed without corrupting user-visible state.
- No destructive production database operation is part of release verification.

## 8. Testing — 10/10

- Unit/source-contract tests, integration tests, SSR tests, browser E2E and WordPress runtime E2E all pass on the same SHA.
- Critical regression tests are behavior-based where behavior can be exercised; source-text assertions alone are not accepted as proof for visual/runtime behavior.
- Failure diagnostics and artifacts are preserved for runtime test failures.
- No critical test is disabled, bypassed, converted to `continue-on-error`, or silently skipped to make CI green.

## 9. CI/CD and release safety — 10/10

- Every required pull-request workflow is green on the exact release-candidate SHA.
- Toolchain versions are pinned where reproducibility requires it.
- Preview builds use a frozen lockfile and do not silently reuse stale build output when freshness is under test.
- Preview is non-production, protected, non-indexable and isolated from customer-facing domains.
- Production deploy, DNS/domain mutation, database migration and merge to `main` require explicit approval and a rollback point.

## 10. Caching and freshness — 10/10

- Preview document responses use `Cache-Control: no-store`.
- Downstream CDN policy is explicitly no-store for Preview documents.
- Vercel-specific cache policy is set at the origin when used; runtime verification follows Vercel semantics and never requires a platform-consumed header to be echoed to the client.
- Protected Preview HTML must not be observed as `x-vercel-cache: HIT`.
- No Service Worker/PWA cache exists unless deliberately introduced with explicit versioning, invalidation and tests.

## 11. Observability and resilience — 10/10

- Server errors have correlation/request IDs.
- Unhandled SSR failures produce a controlled user-facing fallback rather than raw JSON/framework leakage.
- Critical runtime failures are structured and diagnosable without exposing secrets.
- Optional integrations fail safely and cannot take down the public storefront.
- Network/backend unavailability has truthful, bounded fallback behavior.

## 12. Maintainability — 10/10

- No accidental duplicate ignore rules, stale animation engines, duplicate locale restoration owners, obsolete build outputs, or committed caches.
- Dead compatibility code discovered during the release audit is removed or explicitly justified.
- Comments explain non-obvious platform constraints, not obsolete history.
- PR release evidence names the actual final HEAD and is regenerated after the final code change.

## 13. SEO and discoverability — 10/10

- Preview remains `noindex, nofollow, noarchive` by design.
- Production indexing is enabled only at approved go-live and then validated for canonical, alternates, metadata, robots and sitemap behavior.
- Canonical and alternate URLs match the approved production routing model.
- No Preview URL is published as a canonical production URL.

## 14. Commerce integration — 10/10

- Local pinned WordPress/WooCommerce runtime passes first.
- Before production approval, a protected production-like origin must validate real remote catalog reads, cart token lifecycle, add/update/remove/clear, shipping, COD eligibility, checkout and payment-method truth state.
- No checkout/payment success is claimed without remote end-to-end evidence.
- Rollback behavior is documented before source-of-truth cutover.

## 15. Release declaration rule

GARHY TECH may be described as **10/10 / release-ready** only when:

1. all mandatory gates above are satisfied;
2. all required CI checks are green on one exact SHA;
3. browser-level responsive/RTL/accessibility evidence exists for that SHA;
4. performance budgets pass for that SHA;
5. the protected production-like WooCommerce integration gate passes;
6. PR/release documentation has been regenerated for that exact SHA; and
7. no unresolved release-blocking defect is known.

Until then, the score is explicitly **not 10/10**, even if individual subsystems already satisfy their gates.
