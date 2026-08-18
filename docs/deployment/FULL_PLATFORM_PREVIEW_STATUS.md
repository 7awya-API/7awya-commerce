# GARHY TECH Full-Platform Preview Status

## Current phase

Phase 4 prepares the complete current customer-facing TanStack Start application for a Vercel Preview before any final production promotion.

## Source

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Branch: `agent/garhy-platform-preview-phase-4`
- App root: `apps/storefront`
- Stack: TanStack Start + React 19 + Nitro
- Commerce authority: WordPress + WooCommerce

## Preview automation

`.github/workflows/garhy-platform-preview.yml` is the Phase 4 storefront Preview deployment gate.

It performs frozen-lockfile installation, typecheck, lint, tests, production build, canonical Vercel project resolution/restoration, customer-domain safety checks, Preview deployment, non-production identity verification, route smoke checks and Preview evidence capture.

The workflow is explicitly forbidden from invoking a production CLI deployment/promotion command or attaching the GARHY customer-facing domains.

## Vercel bootstrap behavior discovered

The first Phase 4 run restored the missing canonical Vercel project `gt-marketplace`. Vercel then classified that new project's first plain CLI deployment as `target=production` even though the workflow did not pass `--prod`.

The independent identity gate rejected that deployment and marked the run failed. No `garhy.ai` / `www.garhy.ai` domain, DNS record, WordPress runtime, Supabase state or customer traffic was changed.

Phase 4 now handles this Vercel bootstrap quirk fail-closed: it requires a verified second non-production Preview before deleting the exact bootstrap production deployment, then verifies the bootstrap ID is gone. An unexpected production target on any already-existing project is an immediate failure and is not auto-deleted.

The initial bootstrap deployment being recovered is exactly:

`dpl_3prsR49t2ra6sN7BDjg9P6UokQFw`

No release-candidate Preview URL is considered valid until the remediation run and all same-head gates are green.

## Backend status

The protected WordPress/WooCommerce HTTPS origin is not provisioned yet. Therefore the Phase 4 Preview is a complete application-shell/route Preview, not proof of real commerce readiness.

Production-like commerce validation remains blocked until the protected backend origin exists and the Preview is configured against it.

## Final release gate

No final production deployment, `main` merge, public GARHY domain attachment or DNS cutover may occur until:

1. the complete Preview URL is reviewed by the owner;
2. all same-head CI gates are green;
3. the WordPress/WooCommerce origin is provisioned and validated;
4. real catalog/cart/shipping/checkout/order/payment tests pass;
5. explicit owner approval is given for final production promotion.
