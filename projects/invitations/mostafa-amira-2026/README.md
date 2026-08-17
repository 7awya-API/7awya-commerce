# Mostafa & Amira 2026 — Exact Legacy Snapshot

This directory is the non-destructive migration boundary for the first GARHY INVITE flagship project.

## Source baseline

- Repository: `Garhy-tech/-GT--MOSTAFA-AMIRA-WEDDING`
- Commit: `adebbbbd8366f50ac73cf1984ed2080ff0ce5836`
- Tree: `917266c0a04eb1105abb7615eecfb572e6d526c0`
- Imported source root: `legacy-source/`
- Machine-verifiable evidence: `IMPORT_MANIFEST.json`

Every tracked source file is imported byte-for-byte. The source repository's `.git` directory is intentionally excluded because it is repository metadata, not project content.

## Safety boundary

- Files under `legacy-source/` are immutable migration evidence. Do not refactor them in place.
- Nested `.github/workflows`, `vercel.json`, `.replit`, and `supabase/migrations` remain inert because they are below this project boundary.
- This snapshot is not included in the WordPress runtime, WordPress release packages, or any production deployment.
- No Vercel project, Supabase schema, DNS record, domain, or production alias is changed by this import.

Run the provenance check from the repository root:

```bash
node scripts/verify-garhy-invite-import.mjs
```

Later phases may create adapters and extract generic packages, but the exact snapshot and its manifest remain available as the rollback and parity reference.
