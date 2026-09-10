# Production Reconciliation — 2026-09-04

Status: **PENDING EXACT-SHA RELEASE VALIDATION**

## Why this release branch exists

The live `garhy.ai` storefront was traced to Vercel deployment `dpl_5Q7xtuj6PoAt2obzUfa2v1autG1N`, sourced from commit `6a40ca6f94c0e67b3b445c9deab39d73f536bcdf` on historical branch `preview/latest-storefront-20260827`.

That production lineage is 247 commits ahead of canonical `main` (`7294cdc4babc61d14212104bdb1f4b8e828e58e7`). Applying maintenance directly to `main` would therefore risk reverting deployed functionality.

This branch starts from the exact live source commit and applies maintenance fixes additively before reconciling the deployed lineage back into `main` through the repository release gate.

## Maintenance applied

- explicit Dependabot coverage for `apps/storefront`;
- typed TanStack account navigation route contract;
- loopback-only Vite smoke-test server binding;
- removal of the retired integration branch from active storefront CI;
- deterministic JS/TS quality workflow with dependency audits centralized in Security analysis;
- Vercel Preview CLI linking from repository root while preserving `apps/storefront` as the project Root Directory;
- preservation of the newer live WooCommerce release-boundary verification after the Vercel CLI correction;
- documentation and structural validation guards reconciled with the canonical PR Preview and exact-SHA release model.

## Production defect found

The live custom domain currently resolves through a Vercel deployment with `target=null` (Preview semantics). The live HTTP response consequently includes `X-Robots-Tag: noindex, nofollow, noarchive` even though the document metadata declares `index, follow`.

This is a release/control-plane defect, not a page-meta defect. It must be corrected by promoting a validated production-target deployment from the reconciled canonical source rather than by weakening Preview noindex protections.

## Safety boundary

Until the exact release candidate is green:

- do not replace the custom domain target;
- do not mutate DNS/Cloudflare routing;
- do not delete the currently serving deployment;
- do not rewrite `main` history;
- do not remove rollback evidence.

Production promotion is acceptable only after exact-SHA quality, security, integration, browser, WordPress, Preview and final-release gates pass.
