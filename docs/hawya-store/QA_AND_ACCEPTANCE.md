# HΛW¥A STORE — QA and Acceptance

**ID:** HAWYA-QA-001 | **Version:** 1.0.0 | **Status:** Acceptance standard; no tests executed for this documentation task.

## 1. Required result labels
- PASS — test executed against the recorded SHA and passed.
- FAIL — test executed and failed.
- BLOCKED — prerequisite prevented execution.
- NOT_VERIFIED — insufficient evidence.
- NOT_APPLICABLE — reason documented.

Source assertions are not live browser evidence. A passing build is not proof that Production data, payment or shipping works.

## 2. Storefront validation commands
Run from apps/storefront after inspecting current package scripts:
corepack enable
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
pnpm run ci

Root AGENTS.md also lists bash .codex/setup.sh, bash .codex/validate.sh, npm run validate, npm run lint:js, npm run format:check, npm run typecheck, npm run test:e2e, npm run package. Legacy rollback stack checks include composer validate --strict, composer lint, composer analyse and composer test. Do not assume every command works in every environment; record actual output.

## 3. Existing test contracts
apps/storefront/tests/gt-premium-surface.test.mjs includes source checks for brand identity, legacy branding absence, category SVG mapping, distinct visuals for 33 category keys, warm color treatment, selected component geometry, scroll-safe rails, reduced motion and automotive verification evidence. These do not cover every route or interaction.

## 4. Required viewport/locale/theme matrix
AGENTS.md requires widths 1440, 1024, 768, 430, 390 and 320 px. Test Arabic RTL and English LTR, light and dark themes where supported, guest and authenticated states, keyboard and touch, reduced motion/transparency, and loading/empty/error/success/disabled states.

## 5. Route and control testing
For every route: direct load, refresh, in-app navigation, correct title, deep-link, back/forward, auth, 404 and data/error state. Check every visible card, link, button, icon, CTA, menu and footer target. Where an independent page is expected, verify navigation to its own route rather than a scroll-to-anchor/content swap.

For products: verify identity, slug, image, alt, variants, server price, currency, stock, badges and availability. Test add/remove cart and wishlist, quantity changes and unavailable states.

For checkout: validate address, destination, server shipping calculation, selected shipping, eligible payment methods, authoritative total, idempotent retry, order creation and notification. Use staging/safe test transactions; never place a real Production order as a QA shortcut.

## 6. Accessibility and security
Verify keyboard/focus, semantic labels, screen-reader announcements, dialog focus, contrast, RTL numeric/email behavior, reduced motion, XSS/unsafe URLs, session/CSRF/authz, rate limits, privacy minimization, secret isolation and Preview fixture segregation. Measure contrast on rendered states; do not infer WCAG compliance from comments.

## 7. Performance
Measure LCP, INP, CLS, JavaScript/CSS/image/font payloads, route/API latency, caching, failed requests, image priority, Worker cold starts and degraded-backend behavior. Record device, browser, URL, viewport, locale, theme, exact SHA and tool/version.

## 8. Acceptance register template
| ID | Route/component | Expected behavior | Test evidence | SHA | Status | Notes |
|---|---|---|---|---|---|---|
| Example | /product/$slug | Correct product loads; cart mutation reaches server | Browser/API record | exact SHA | NOT_VERIFIED | Await test |

Coverage must be reported as PASS items divided by all enumerated required items, with FAIL, BLOCKED and NOT_VERIFIED counts. The denominator must be explicit.

## 9. Baseline execution status
- Focused source/architecture/brand/route inspection: PASS (not a full repository audit).
- Typecheck, lint, unit tests and build: NOT_VERIFIED; not run in this session.
- Live browser crawl: NOT_VERIFIED; no live browser preview inspected.
- Production DB/migration ledger: NOT_VERIFIED; no DB query performed.
- Cloudflare state and current deployed SHA: NOT_VERIFIED; runbook inspected only.
- Accessibility/performance: NOT_VERIFIED; no current measurement executed.
- All visible element destinations: NOT_VERIFIED; full interaction matrix pending.


## 10. Live execution evidence — 2026-12-17
- GitHub Actions for docs head 1ddb69862da65c9256afab8da2934b92c723deaf: startup_failure; zero jobs. Not authoritative per deploy runbook.
- Cloudflare Preview build 85fbdb3f-9a2b-42fd-b335-bf2f0236284f: FAIL. Dependency install and pnpm run assets succeeded. pnpm run typecheck completed (Vite development build and tsc --noEmit). pnpm run lint:ci failed Prettier check in five existing files: src/components/commerce/mobile-reference-results.tsx, src/components/home/hero.tsx, src/gt-surface-system.css, src/lib/commerce/category-visuals.ts, src/routes/catalog.$category.tsx. ESLint, unit tests and final build were not reached.
- Preview-only build 5220734c-c208-41ef-b37b-563b6744863a was queued for exact docs head SHA 1ddb69862da65c9256afab8da2934b92c723deaf; Final result: FAIL at 2026-12-17T07:42:02Z. Prettier check failed on the same five source files after typecheck; tests and final build were not reached. No Preview deployment was produced. No production deploy.
- Historical successful build 16488120-d2c6-4542-8d49-cef30b74478b completed 2026-12-06 for commit 4ad551eaf20c571521b09680075568501255ab39; it does not validate current head.
- Live browser crawl NOT_VERIFIED: browser context unavailable and public URL fetch failed.
- Supabase read-only queries and Cloudflare config inspection succeeded; no writes or secret reads. See PRODUCTION_READ_ONLY_AUDIT.md.
