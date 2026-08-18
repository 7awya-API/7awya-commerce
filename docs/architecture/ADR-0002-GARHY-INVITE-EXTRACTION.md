# ADR-0002: GARHY INVITE Incremental Extraction

- Status: Accepted for Phase 3 implementation
- Date: 2026-08-18
- Decision owner: GARHY TECH
- Implementation phase: Phase 3 — parity-first extraction

## Context

ADR-0001 established `Garhy-tech/gt-marketplace-wordpress` as the canonical transitional monorepo while preserving WordPress/WooCommerce root paths and keeping GARHY INVITE deployment ownership independent.

Phase 2 imported `Garhy-tech/-GT--MOSTAFA-AMIRA-WEDDING` at immutable commit `adebbbbd8366f50ac73cf1984ed2080ff0ce5836` under `projects/invitations/mostafa-amira-2026/legacy-source/` with a machine-verifiable manifest. That snapshot is migration evidence and must not be refactored in place.

The imported source already contains three reusable product primitives that can be extracted without changing the flagship presentation:

1. `platform/runtime/core.js` — lifecycle, RSVP-window, invitation-token, locale, Supabase RPC, and telemetry primitives;
2. `platform/event.schema.json` — the event configuration contract;
3. `app-v2/event.json` — the first verified event configuration that exercises that contract.

The isolated GARHY INVITE Vercel Preview boundary has also been re-verified before Phase 3. The inspected Preview deployment is `READY` and non-production. Its source commit `9225440a51c370ae44d3f062067865e4fbe3111d` differs from the imported source commit only by `deploy/vercel.production.json` and `docs/production-status.md`; no application/runtime path changed between those commits.

## Decision

Extract GARHY INVITE incrementally, preserving a byte-for-byte legacy reference and proving parity before each consumer switch.

### Phase 3A — event engine contract

1. Create `packages/event-engine/**` from the verified reusable behavior in `legacy-source/platform/runtime/core.js`.
2. Preserve the current browser contract (`window.GarhyInviteCore`) during the first extraction so application behavior is not coupled to a framework migration.
3. Add deterministic parity tests that execute both the immutable legacy runtime and the extracted runtime against the same lifecycle, RSVP, token, and locale cases.
4. Do not modify `projects/invitations/mostafa-amira-2026/legacy-source/**`.
5. Do not introduce a root workspace manager or change existing WordPress package tooling.

Phase 3A completed with the extracted browser core sharing the exact Git blob SHA with the immutable legacy runtime. Its dedicated parity workflow and all repository-wide checks passed before Phase 3B began.

### Phase 3B — event schema and flagship configuration

1. Promote the event schema into the generic event-engine boundary only after Phase 3A parity passes.
2. Create the non-legacy flagship configuration under `projects/invitations/mostafa-amira-2026/**` as a derived, reviewable file.
3. Validate the derived configuration against the promoted schema and compare it with `legacy-source/app-v2/event.json` before switching any runtime consumer.
4. Correct schema/instance inconsistencies only in the promoted contract; the immutable legacy evidence remains untouched.

During Phase 3B validation, two pre-existing schema/instance mismatches were identified in the immutable source:

- the instance contains a `$schema` property while the legacy schema has `additionalProperties: false` and does not declare `$schema`;
- `assetOrigin` is the verified relative value `/assets/v2`, while the legacy schema declares the stricter absolute `uri` format.

The promoted schema therefore makes exactly two compatibility corrections:

- explicitly allows instance `$schema` as a `uri-reference`;
- changes `assetOrigin` from `uri` to `uri-reference`.

`tests/garhy-invite/event-schema-parity.mjs` locks these as the only schema differences and locks the derived flagship event as semantically identical to the legacy event except for its schema-reference path.

### Phase 3C — application shell

1. Create `apps/invite/**` only when it can consume the extracted event-engine contract and the verified flagship configuration in the same change set.
2. The first application shell must preserve the approved Mostafa & Amira V2 behavior and visual output before any generic theme abstraction is introduced.
3. Framework migration is explicitly deferred. Static/browser compatibility remains valid until a later ADR approves a runtime-stack change.

## Deployment boundary

Phase 3 is migration work, not production authorization.

- GARHY INVITE Preview may use only the isolated Preview project `garhy-invite-v2-preview` (`prj_IGvUFSpbw066ZLUfvIezMdZNIFEy`).
- No Phase 3 workflow may use `--prod`.
- The production project `mostafa-amira-2026` remains an independent rollback anchor.
- No production alias, GARHY domain, DNS record, or traffic route may be changed.
- No Supabase migration or data mutation is authorized by this ADR.

## Security constraints

- No Vercel token, Supabase service-role key, RSVP payload, guest identity, invitation token, or customer data may be committed.
- The extracted Supabase client must remain publishable-key only and keep RPC calls bounded to the existing allowlisted contract.
- Invitation tokens remain opaque and validated before use.
- Telemetry must remain data-minimized and must not add guest names, RSVP messages, or private identifiers.

## Validation gates

Each Phase 3 extraction change must keep all applicable existing repository gates green and add its own path-scoped validation.

Phase 3A/3B gates:

- Phase 2 import provenance remains exact;
- extracted JavaScript parses successfully;
- legacy/extracted lifecycle parity;
- legacy/extracted RSVP-window parity;
- legacy/extracted invitation-token parity;
- legacy/extracted locale parity;
- promoted-schema difference set is restricted to the two documented compatibility corrections;
- derived flagship configuration is semantically identical to the immutable event except for `$schema` path;
- derived flagship configuration validates against the promoted schema;
- no writes under `legacy-source/**`;
- repository validation and security analysis remain green.

A later application-consumer switch additionally requires browser parity on the isolated Preview deployment.

## Rollback

Phase 3 changes remain stacked on the unmerged Phase 2 branch. Rollback is to close the Phase 3 Draft PR and delete its branch. The immutable legacy snapshot, the legacy repository, production Vercel deployment, production domains, and Supabase state remain untouched.
