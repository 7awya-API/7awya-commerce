# ADR-0003: GARHY TECH Full-Platform Preview Gate

- Status: Accepted for Phase 4 Preview implementation
- Date: 2026-08-18
- Decision owner: GARHY TECH
- Implementation phase: Phase 4 — full-platform Preview and release-gate automation

## Context

The canonical repository is `Garhy-tech/gt-marketplace-wordpress`. The current stacked integration head contains the TanStack Start storefront under `apps/storefront/`, the WordPress/WooCommerce backend source, GARHY INVITE, email-worker, GTBot and the supporting architecture/CI contracts.

Phase 3 completed the GARHY INVITE extraction and isolated Preview gate, including deterministic mobile bottom-navigation behavior requested during owner QA.

The storefront architecture records `gt-marketplace` as the single canonical Vercel project for the customer-facing TanStack Start application. A live Vercel team inspection on 2026-08-18, however, returned no `gt-marketplace` project in team `GARHY` (`team_mZ52AwdCUXSmkLKH3YMqqf5U`), and direct project lookup returned 404. The repository documentation therefore contained stale platform-state evidence and was not treated as proof that the project still existed.

Separately, `docs/deployment/HOSTING_NOT_CONFIGURED.md` correctly records that the protected WordPress/WooCommerce HTTPS origin has not yet been provisioned. A storefront Preview can therefore prove application build, routing, SSR, layout, accessibility/security headers and rollback mechanics, but it cannot be represented as production-like commerce validation until a real protected WooCommerce origin exists.

## Decision

Create a dedicated Phase 4 branch stacked on the validated Phase 3 head and establish a fail-closed, Preview-only full-platform release gate.

### 1. Canonical storefront Preview project

The intended Vercel storefront project name remains exactly:

`gt-marketplace`

The Phase 4 workflow may restore this project only if it is absent from the GARHY team. It must never create a second differently named storefront project as a workaround.

Project restoration is a Preview infrastructure action only. It is not production authorization.

### 2. Deployment source

The Preview deployment source is:

- repository: `Garhy-tech/gt-marketplace-wordpress`;
- branch: `agent/garhy-platform-preview-phase-4`;
- application root: `apps/storefront`;
- runtime target: TanStack Start / Nitro on Vercel;
- Node.js verification target: 24;
- package manager: pnpm with the committed lockfile.

The repository root must never be deployed as the Vercel storefront application.

### 3. Preview-only safety boundary

The workflow must:

- authenticate only through the repository `VERCEL_TOKEN` secret;
- use Vercel team `GARHY`;
- request a normal Vercel Preview deployment and never pass `--prod`;
- never call `vercel promote`;
- never create or modify customer-facing aliases or domains;
- never modify DNS;
- never mutate WordPress/WooCommerce or Supabase data;
- never merge to `main` automatically;
- record the exact Preview URL as a CI artifact.

### 4. Vercel first-deployment bootstrap exception

The first execution of the Phase 4 gate restored the missing `gt-marketplace` project and then invoked plain `vercel deploy` without `--prod`. Vercel assigned that new project's first deployment to the production target automatically. The workflow's independent target check detected this and failed closed before route/evidence success was reported.

Observed bootstrap deployment:

- project: `gt-marketplace` (`prj_F4A5JOuIRx8b4wpezcnrayTE03jB`);
- deployment: `dpl_3prsR49t2ra6sN7BDjg9P6UokQFw`;
- customer GARHY domains: none;
- DNS changes: none;
- WordPress/Supabase changes: none.

This platform-specific first-deployment behavior does not expand the production authorization boundary. The Phase 4 gate handles it as a rollback exception:

1. if and only if the workflow created the Vercel project in the same run and the first plain deployment reports `target=production`, capture the exact deployment ID;
2. create a second plain deployment and require `READY` with no production target;
3. only after that verified Preview exists, delete the captured bootstrap deployment through the official Vercel deployment API;
4. verify the deleted bootstrap ID returns 404;
5. if an existing project unexpectedly receives a production-target deployment, fail immediately rather than deleting or promoting anything;
6. the known bootstrap from the first failed Phase 4 run is recovered by exact immutable deployment ID, never by broad production-deployment deletion.

The bootstrap rollback is therefore narrowly scoped, auditable and fail-closed. It is not permission to publish production traffic.

### 5. Full-platform Preview meaning

Until the protected WordPress/WooCommerce origin exists, "full-platform Preview" means the complete current customer-facing application shell and route surface from the canonical monorepo, not a claim that real commerce transactions have been validated.

The Preview must remain non-indexable at the Vercel Preview layer. Missing backend commerce configuration must not be disguised as production readiness.

A later production-like Preview must additionally configure the protected WooCommerce origin and pass catalog, product, search, cart, customer/shipping, checkout, order creation, gateway callback/webhook and rollback tests.

### 6. Validation gates

Before a Phase 4 Preview URL is presented as the release-candidate Preview, all of the following must pass on the same commit:

1. repository validation;
2. PHP quality;
3. JavaScript/TypeScript quality;
4. security analysis;
5. production security baseline;
6. storefront integration contract where applicable;
7. GARHY INVITE parity checks where applicable;
8. storefront dependency install from the frozen lockfile;
9. storefront typecheck;
10. storefront lint;
11. storefront tests;
12. storefront production build;
13. Vercel project identity check/restoration;
14. Vercel customer-domain absence check;
15. Preview deployment with no production target;
16. bootstrap-production rollback verification when required;
17. protected Preview HTTP verification;
18. route smoke checks;
19. security/noindex verification where supported;
20. Preview URL artifact capture.

If any gate fails, the Preview is not release-ready and production remains blocked.

## Production boundary

Phase 4 does not authorize:

- `vercel deploy --prod`;
- `vercel promote`;
- `garhy.ai` or `www.garhy.ai` attachment;
- DNS changes;
- WordPress production deployment;
- database migrations or data mutations;
- payment-provider activation;
- `main` merge.

Final production promotion requires a separate explicit owner approval after the complete Preview has been reviewed.

## External blocker

The protected WordPress/WooCommerce HTTPS origin is still not provisioned. This remains the hard blocker for production-like commerce QA and final release approval.

## Rollback

Delete Phase 4 Preview-only deployments/project if necessary and close the Phase 4 Draft PR. Phase 3, the immutable GARHY INVITE migration evidence, current customer-facing production systems, domains and data remain untouched.
