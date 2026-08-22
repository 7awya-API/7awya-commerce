# GARHY TECH Full-Platform Preview Status

## Current checkpoint

The organization migration is complete and the current non-production checkpoint is the post-migration CodeQL hardening branch. Security hardening is validated in a dedicated pull request before any rule requiring CodeQL results is enabled on `main`.

The Preview exists to verify the complete current customer-facing TanStack Start application without authorizing production promotion, a `main` merge, a public GARHY domain change, DNS changes, or production data mutation.

## Source

- Repository: `garhy-tech-hq/gt-marketplace-wordpress`
- Storefront app root: `apps/storefront`
- Stack: TanStack Start + React 19 + Nitro
- Commerce authority: WordPress + WooCommerce
- Root WordPress toolchain: Node 22, PHP 8.2, wp-env
- Storefront Preview toolchain: Node 24, pnpm 10.28.0

The exact branch, head SHA, workflow run, Vercel deployment ID and Preview URL are recorded on the active hardening PR because those values change on every verified repair commit.

## Security hardening checkpoint

`.github/workflows/codeql.yml` provides GitHub CodeQL advanced scanning for the CodeQL-supported surfaces in this repository:

- JavaScript / TypeScript application code;
- GitHub Actions workflow code.

The workflow runs on pull requests to `main`, pushes to `main`, a weekly schedule and explicit manual dispatch. It uses CodeQL Action v4, `security-extended` queries, read-only repository/package/action permissions plus the minimum `security-events: write` permission required to upload code-scanning results.

PHP remains covered by the repository's existing PHP quality and security-analysis workflows because GitHub CodeQL does not natively analyze PHP.

The `main` ruleset must not require CodeQL results until a successful CodeQL analysis has uploaded and GitHub has processed SARIF evidence. This sequencing prevents a protection deadlock.

## Preview automation

`.github/workflows/garhy-platform-preview.yml` is the storefront Preview deployment gate.

It performs a frozen-lockfile install, typecheck, lint, tests, production build, canonical Vercel project resolution/restoration, customer-domain safety checks, Preview deployment, non-production identity verification, protected route smoke checks and evidence capture.

The workflow uses a pinned Vercel CLI and pinned GitHub Actions. It is explicitly forbidden from invoking a production CLI deployment/promotion command or attaching customer-facing GARHY domains.

Preview responses are application-enforced with:

- `X-Robots-Tag: noindex, nofollow, noarchive`
- `Cache-Control: no-store`

Vercel deployment protection remains an additional control, not the sole crawler-isolation mechanism.

## Vercel bootstrap behavior

The first restored canonical Vercel project deployment demonstrated that Vercel can classify the first plain CLI deployment of a newly created project as `target=production` even when `--prod` is absent.

The workflow therefore handles only that narrowly defined bootstrap case fail-closed: it requires a verified second non-production Preview before deleting the exact bootstrap production deployment. Any unexpected production target on an already-existing project is an immediate failure and is not auto-deleted.

The historical bootstrap deployment remediated during Phase 4 was:

`dpl_3prsR49t2ra6sN7BDjg9P6UokQFw`

That historical event did not attach `garhy.ai` / `www.garhy.ai`, change DNS, alter WordPress/Supabase state, or route customer traffic.

## WordPress / WooCommerce runtime verification

The Vercel Preview and the WordPress runtime are separate verification layers.

WordPress/WooCommerce is exercised with the pinned local `wp-env` workflow, including theme/plugin activation, deterministic fixtures, Chromium/Playwright browser tests, responsive RTL/LTR checks, WooCommerce AJAX cart-fragment behavior, and GT BOT guest/authentication controls.

The current Vercel Preview does **not** have a protected production-like WordPress/WooCommerce HTTPS origin. Therefore it proves the application shell and Preview isolation, but it is not proof of production commerce readiness.

## Final release gate

No final production deployment, `main` merge, public GARHY domain attachment or DNS cutover may occur until all of the following are true:

1. all same-head audit/CI gates are green;
2. the non-production Preview is runtime-verified;
3. the WordPress/WooCommerce runtime tests are green;
4. a protected production-like WordPress/WooCommerce origin is provisioned and validated;
5. real catalog/cart/shipping/checkout/order/payment tests pass against that protected origin;
6. the owner gives explicit approval for production promotion.
