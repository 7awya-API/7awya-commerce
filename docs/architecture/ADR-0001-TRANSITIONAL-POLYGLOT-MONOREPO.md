# ADR-0001: Transitional Polyglot Monorepo

- Status: Accepted for transitional implementation
- Date: 2026-08-17
- Decision owner: GARHY TECH
- Implementation phase: Phase 1 — non-destructive scaffolding

## Context

`Garhy-tech/gt-marketplace-wordpress` is the canonical GARHY TECH repository selected for gradual consolidation. Its advanced implementation keeps WordPress and WooCommerce tooling at the repository root and relies on root-relative paths in `.wp-env.json`, Composer, npm, GitHub Actions, Playwright, release packaging, Docker, backup, restore, and deployment scripts.

GARHY INVITE currently remains operational in `Garhy-tech/-GT--MOSTAFA-AMIRA-WEDDING`, with an independent Vercel production deployment and a Supabase backend. The current production deployment must remain an independent rollback anchor while the monorepo migration is proved in Preview.

Moving WordPress into `/wordpress`, changing production routing, or importing and refactoring GARHY INVITE in one step would combine unrelated failure modes and weaken rollback.

## Decision

Adopt a transitional polyglot monorepo with a WordPress compatibility envelope:

1. Keep WordPress, WooCommerce, `.wp-env.json`, root Composer/npm metadata, `wp-content`, `deploy/production`, and their current validation paths at the repository root during the transition.
2. Do not move, rename, or wrap existing WordPress runtime paths in Phase 1.
3. Add GARHY INVITE later as an isolated application under `apps/invite` only after an exact, provenance-recorded source import passes parity validation.
4. Store event-specific configuration, copy, theme material, and media under `projects/invitations/mostafa-amira-2026` after the exact import is established.
5. Extract reusable behavior incrementally into purpose-specific packages such as `event-engine`, `i18n`, `rsvp`, `guest-pass`, and `analytics`; do not create empty package abstractions before a verified consumer exists.
6. Keep deployment ownership independent:
   - GT Marketplace WordPress/WooCommerce uses its WordPress pipeline and is not deployed through Vercel under this decision.
   - GARHY INVITE keeps its existing Vercel project and Supabase project until an approved production source switch.
   - Shared-package changes run only the affected application checks.
7. Do not introduce a root JavaScript workspace manager in Phase 1. The root npm workflow and the existing nested pnpm storefront workflow remain isolated until a dedicated package-management ADR is approved.
8. Preserve `apps/storefront` and its historical documentation without treating them as current production authorization. Any activation, Vercel reconnection, domain change, or removal requires a separate audit and explicit approval.

## Phase 1 scope

Phase 1 is documentation and provenance only:

- this ADR;
- a path and deployment ownership map;
- an immutable current-state baseline manifest.

Phase 1 does not add GARHY INVITE source, modify product behavior, change CI triggers, modify Vercel or Supabase, deploy Preview, merge to `main`, or change DNS.

## Consequences

### Positive

- Existing WordPress QA, packaging, deployment, and rollback paths remain stable.
- GARHY INVITE can be validated independently before any production source switch.
- A failed application migration cannot require a simultaneous WordPress rollback.
- Path-scoped CI and deployment ownership can be introduced incrementally.

### Trade-offs

- The repository temporarily retains mixed runtime conventions.
- Root WordPress paths remain a compatibility constraint.
- Existing headless-storefront documentation requires a later reconciliation ADR; it is not deleted in this phase.
- Shared packages cannot be considered stable until parity tests exist for at least one invitation project.

## Security and data constraints

- WooCommerce remains the authority for GT Marketplace commerce data.
- The existing GARHY INVITE Supabase project remains the authority for its invitation data during migration.
- No service-role key, Vercel token, WordPress secret, HMAC secret, customer data, RSVP payload, or invitation token may enter the repository or migration manifests.
- Supabase migration history must be reconciled before any schema change.
- Production deployments, domains, DNS, and database state require separate explicit approval.

## Validation

This decision is accepted only for transitional scaffolding. Each later phase must provide its own:

- exact source SHA and asset checksums;
- applicable CI results;
- Preview evidence;
- security review;
- data migration/recovery plan;
- rollback anchor and exit criteria.

## Rollback

Revert the Phase 1 documentation commit or delete the unmerged feature branch. No application, deployment, DNS, or database rollback is required because this phase changes none of them.
