# GARHY INVITE Event Engine

`packages/event-engine` is the first reusable runtime boundary extracted from the immutable Mostafa & Amira GARHY INVITE snapshot.

## Phase 3A contract

- `browser/core.js` intentionally preserves the current `window.GarhyInviteCore` API.
- The initial extraction is byte-for-byte identical to `projects/invitations/mostafa-amira-2026/legacy-source/platform/runtime/core.js`.
- `tests/garhy-invite/event-engine-parity.mjs` proves exact-source and behavioral parity for lifecycle resolution, RSVP availability, invitation-token parsing, locale handling, and the browser API surface.
- The immutable legacy snapshot must never be edited to make the extracted package pass.

## Current public API

- `resolveLifecycle(event, now)`
- `isRsvpOpen(event, now)`
- `inviteTokenFromLocation(location)`
- `safeLocale(value, fallback)`
- `createClient(config)`
- `emit(name, detail)`

## Deployment status

This package is not independently deployed and does not authorize a GARHY INVITE production source switch. A runtime consumer under `apps/invite/**` will be introduced only after this parity gate is green.

## Validation

From the repository root:

```bash
node --check packages/event-engine/browser/core.js
node tests/garhy-invite/event-engine-parity.mjs
node scripts/verify-garhy-invite-import.mjs
```
