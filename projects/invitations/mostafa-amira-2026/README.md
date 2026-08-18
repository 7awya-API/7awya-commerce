# Mostafa & Amira 2026 — Migration Boundary

This directory is the non-destructive migration boundary for the first GARHY INVITE flagship project.

## Source baseline

- Repository: `Garhy-tech/-GT--MOSTAFA-AMIRA-WEDDING`
- Commit: `adebbbbd8366f50ac73cf1984ed2080ff0ce5836`
- Tree: `917266c0a04eb1105abb7615eecfb572e6d526c0`
- Imported source root: `legacy-source/`
- Machine-verifiable evidence: `IMPORT_MANIFEST.json`

Every tracked source file under `legacy-source/` is imported byte-for-byte. The source repository's `.git` directory is intentionally excluded because it is repository metadata, not project content.

## Derived Phase 3 configuration

`event.json` is the first non-legacy event configuration derived from `legacy-source/app-v2/event.json`.

It preserves the event data exactly and changes only its `$schema` reference so it points to the promoted generic contract at `packages/event-engine/event.schema.json`. `tests/garhy-invite/event-schema-parity.mjs` enforces that restriction and validates the derived configuration against the promoted schema.

## Safety boundary

- Files under `legacy-source/` are immutable migration evidence. Do not refactor them in place.
- Nested `.github/workflows`, `vercel.json`, `.replit`, and `supabase/migrations` remain inert because they are below this project boundary.
- The derived `event.json` is not yet a production runtime source.
- This migration boundary is not included in the WordPress release package.
- No Vercel production project, Supabase schema/data, DNS record, GARHY domain, or production alias is changed by Phase 2 or Phase 3A/3B.

Run the migration checks from the repository root:

```bash
node scripts/verify-garhy-invite-import.mjs
node tests/garhy-invite/event-engine-parity.mjs
node tests/garhy-invite/event-schema-parity.mjs
```

The exact snapshot and its manifest remain the rollback and parity reference while later phases introduce a verified `apps/invite/**` consumer.
