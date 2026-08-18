# GARHY INVITE Public Application Shell

`apps/invite` assembles the public GARHY INVITE guest experience from verified migration inputs without modifying the immutable Mostafa & Amira legacy snapshot.

## Current Phase 3C assembly

`build-release.mjs` creates a minimal static release from:

- immutable presentation shell: `projects/invitations/mostafa-amira-2026/legacy-source/app-v2/**`;
- immutable verified media: `projects/invitations/mostafa-amira-2026/legacy-source/assets/v2/**`;
- extracted runtime: `packages/event-engine/browser/core.js`;
- derived flagship configuration: `projects/invitations/mostafa-amira-2026/event.json`;
- promoted schema: `packages/event-engine/event.schema.json`;
- isolated Preview contract: `infrastructure/vercel/invite/vercel.preview.json`.

The builder intentionally emits only the files required by the public V2 experience. Historical workflows, design-system material, documentation, Supabase migrations, and deployment source files are not copied into the public release.

## Build

```bash
node apps/invite/build-release.mjs --output dist/garhy-invite
```

## Validation

```bash
node tests/garhy-invite/event-engine-parity.mjs
node tests/garhy-invite/event-schema-parity.mjs
node apps/invite/build-release.mjs --output dist/garhy-invite
node tests/garhy-invite/app-shell-release-parity.mjs --release dist/garhy-invite
```

GitHub Actions additionally runs the existing source-pinned Chromium smoke suite against the assembled application at desktop 1440px and mobile 390px viewports.

## Release boundary

This shell is Preview-only during Phase 3. It does not authorize `--prod`, production aliases, GARHY domain changes, DNS changes, or Supabase mutations. Production remains on its existing independent rollback anchor until an explicit release decision after Preview QA.
