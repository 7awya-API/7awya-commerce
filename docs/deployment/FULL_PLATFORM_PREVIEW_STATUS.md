# GARHY TECH Full-Platform Preview Status

## Current checkpoint

The active non-production checkpoint is the production-lineage reconciliation release candidate on `release/garhy-production-reconciliation-20260904`. The candidate starts from the lineage currently serving the customer-facing storefront and applies cleanup, reliability and release-governance fixes additively.

The Preview exists to verify the complete current customer-facing TanStack Start application without authorizing production promotion, a `main` merge, a public GARHY domain change, DNS changes, or production data mutation.

## Source

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Storefront app root: `apps/storefront`
- Stack: TanStack Start + React 19 + Nitro
- Commerce authority: WordPress + WooCommerce
- Root WordPress toolchain: Node 22, PHP 8.2, wp-env
- Storefront Preview toolchain: Node 24, pnpm 10.28.0

The exact branch, head SHA, workflow run, Vercel deployment ID and Preview URL are recorded by the active release-candidate workflows because those values change on every verified repair commit.

## Security hardening checkpoint

`.github/workflows/codeql.yml` provides GitHub CodeQL advanced scanning for the CodeQL-supported surfaces in this repository:

- JavaScript / TypeScript application code;
- GitHub Actions workflow code.

The workflow runs on pull requests to `main`, pushes to `main`, a weekly schedule and explicit manual dispatch. It uses pinned actions, `security-extended` queries, read-only repository/package/action permissions plus the minimum `security-events: write` permission required to upload code-scanning results.

PHP remains covered by the repository's PHP quality and security-analysis workflows because GitHub CodeQL does not natively analyze PHP.

## Integrated Preview automation

`.github/workflows/garhy-platform-preview.yml` is the storefront Preview deployment gate.

For each release candidate it:

1. performs frozen-lockfile install, typecheck, lint, tests and production build;
2. starts pinned WordPress/WooCommerce in isolated `wp-env` containers;
3. activates only the repository theme/plugins and deterministic QA fixture plugin;
4. disables WordPress public indexing and seeds deterministic test catalog data;
5. exposes that isolated runtime through a random, ephemeral Cloudflare Quick Tunnel;
6. verifies the WooCommerce Store API contract over the temporary HTTPS endpoint;
7. injects that endpoint only into the exact Vercel Preview deployment for the current CI run;
8. verifies the customer-facing route surface, commerce routes, GARHY Work, GARHY INVITE, metadata and cache/robots protections;
9. records exact Preview evidence and then terminates the temporary WooCommerce tunnel/runtime.

The temporary WordPress endpoint contains QA fixtures only. It is not a production origin, is not attached to GARHY DNS, and is destroyed with the workflow runner.

The workflow uses a pinned Vercel CLI, pinned GitHub Actions and pinned Cloudflare Tunnel client. It is explicitly forbidden from invoking a production deployment/promotion command or attaching customer-facing GARHY domains.

Preview responses are application-enforced with:

- `X-Robots-Tag: noindex, nofollow, noarchive`
- `Cache-Control: no-store`
- downstream CDN no-store enforcement

Vercel deployment protection remains an additional control, not the sole crawler-isolation mechanism.

## Vercel bootstrap behavior

The first restored canonical Vercel project deployment demonstrated that Vercel can classify the first plain CLI deployment of a newly created project as `target=production` even when `--prod` is absent.

The workflow therefore handles only that narrowly defined bootstrap case fail-closed: it requires a verified second non-production Preview before deleting the exact bootstrap production deployment. Any unexpected production target on an already-existing project is an immediate failure and is not auto-deleted.

The historical bootstrap deployment remediated during Phase 4 was:

`dpl_3prsR49t2ra6sN7BDjg9P6UokQFw`

That historical event did not attach `garhy.ai` / `www.garhy.ai`, change DNS, alter WordPress/Supabase state, or route customer traffic.

## WordPress / WooCommerce runtime verification

There are now two separate WooCommerce verification boundaries:

- **Integrated Preview boundary:** an isolated `wp-env` WooCommerce runtime is exposed temporarily to the exact Vercel Preview. This proves that the current headless storefront and current WordPress/WooCommerce code can communicate end-to-end without using production data.
- **Production readiness boundary:** `.github/workflows/production-commerce-origin-readiness.yml` reads the canonical Vercel project's Production commerce configuration and validates the real protected WooCommerce HTTPS origin without mutating Preview or Production settings.

The integrated Preview can therefore become green before production infrastructure is provisioned, while the Production readiness gate remains fail-closed until the real protected origin exists and passes the Store API probe.

## Final release gate

No final production deployment, `main` merge, public GARHY domain attachment or DNS cutover may occur until all of the following are true:

1. all exact-head audit/CI gates are green;
2. the integrated non-production Preview is runtime-verified;
3. the standalone WordPress/WooCommerce runtime and backup/restore tests are green;
4. a protected production WordPress/WooCommerce origin is provisioned and configured in Vercel Production;
5. `Production commerce origin readiness` passes against that real origin;
6. the final release manifest binds the verified Vercel deployment and all required evidence to the exact release SHA;
7. the owner gives explicit production-cutover approval bound to that exact SHA.
