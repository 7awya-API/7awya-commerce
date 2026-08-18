# GARHY INVITE Event Engine

`packages/event-engine` is the first reusable runtime boundary extracted from the immutable Mostafa & Amira GARHY INVITE snapshot.

## Phase 3A contract

- `browser/core.js` intentionally preserves the current `window.GarhyInviteCore` API.
- The initial extraction is byte-for-byte identical to `projects/invitations/mostafa-amira-2026/legacy-source/platform/runtime/core.js`.
- `tests/garhy-invite/event-engine-parity.mjs` proves exact-source and behavioral parity for lifecycle resolution, RSVP availability, invitation-token parsing, locale handling, and the browser API surface.
- The immutable legacy snapshot must never be edited to make the extracted package pass.

## Phase 3B schema contract

- `event.schema.json` is the promoted generic GARHY INVITE event contract.
- `projects/invitations/mostafa-amira-2026/event.json` is the first derived flagship configuration.
- The immutable legacy schema and event remain the comparison baseline.
- Two legacy schema/instance inconsistencies are intentionally corrected only in the promoted schema: instance `$schema` is permitted, and `assetOrigin` accepts a relative URI reference such as `/assets/v2`.
- `tests/garhy-invite/event-schema-parity.mjs` fails if any additional schema drift or flagship configuration drift is introduced.

## Current public API

- `resolveLifecycle(event, now)`
- `isRsvpOpen(event, now)`
- `inviteTokenFromLocation(location)`
- `safeLocale(value, fallback)`
- `createClient(config)`
- `emit(name, detail)`

## Deployment status

This package is not independently deployed and does not authorize a GARHY INVITE production source switch. A runtime consumer under `apps/invite/**` will be introduced only after the Phase 3B parity gate is green.

## Validation

From the repository root:

```bash
node --check packages/event-engine/browser/core.js
node tests/garhy-invite/event-engine-parity.mjs
node tests/garhy-invite/event-schema-parity.mjs
node scripts/verify-garhy-invite-import.mjs
```
