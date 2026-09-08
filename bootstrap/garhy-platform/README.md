# GARHY Platform

Canonical shared-platform repository bootstrap for the GARHY ecosystem.

**Target repository:** `garhy-tech-hq/garhy-platform`  
**Repository strategy:** Hybrid  
**Status:** Bootstrap ready; target repository creation still required.

## Scope

This repository owns shared platform applications and reusable cross-product packages. It does **not** absorb independent products merely to create a monorepo.

### Applications

- `apps/platform` — shared platform shell and composition layer; not a duplicate public brand site.
- `apps/control-center` — GARHY Control Center for `app.garhy.tech`.
- `apps/developer` — developer experience surfaced through the GARHY TECH platform; no new domain is claimed by this bootstrap.
- `apps/customer` — customer experience surfaced through the GARHY TECH platform; no new domain is claimed by this bootstrap.
- `apps/shared-services` — shared service composition and internal platform workers.

### Packages

- `packages/auth` — OIDC client/session contracts for the central issuer `id.garhy.tech`; it must never become a second identity provider.
- `packages/design-system` — shared visual primitives and tokens.
- `packages/api-client` — typed clients for `api.garhy.tech` and approved internal services.
- `packages/shared-types` — stable cross-application types.
- `packages/observability` — logging, tracing, metrics and error-reporting contracts.
- `packages/security` — shared secure defaults, validation and policy helpers.
- `packages/analytics` — privacy-aware analytics contracts.
- `packages/config` — typed environment and runtime configuration.

## Explicit non-goals

Marketplace storefront/commerce, wedding/invite applications, GARHY AI Studio/Hana, and independent customer projects remain outside this repository unless a later dependency audit proves a shared component should be extracted.

The legacy platform branch in `gt-marketplace-wordpress` is a migration source only. Its direct Supabase magic-link flow is not accepted as the final identity architecture because GARHY ID at `id.garhy.tech` is the canonical OAuth2/OIDC issuer.

Run `pnpm validate:structure` from this bootstrap root to verify the repository boundaries.