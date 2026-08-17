# GARHY TECH Migration Records

This directory stores immutable, non-secret migration baselines and later phase evidence.

## Rules

1. Never overwrite a baseline after it has been used by a migration phase. Add a new dated capture instead.
2. Record exact Git SHAs and platform resource identifiers, but never credentials, environment-variable values, invitation tokens, customer data, RSVP payloads, cookies, or signed Preview URLs.
3. A baseline records observed state; it does not authorize a deployment, DNS change, merge, database migration, project deletion, or repository archive.
4. Re-fetch live state before every phase. A historical baseline must not be treated as current state.
5. Every migration phase records validation, rollback, and exit criteria before production promotion.

The first capture is `baselines/2026-08-17.json`.
