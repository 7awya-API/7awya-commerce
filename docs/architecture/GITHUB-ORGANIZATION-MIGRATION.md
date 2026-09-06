# GARHY GitHub Organization Consolidation v1

**Status:** MIGRATION LOCKED — OWNERSHIP PARTIAL  
**Snapshot:** 2026-09-06  
**Canonical organization:** `garhy-tech-hq`

## Decision

`garhy-tech-hq` is the sole long-term GitHub organization target for GARHY-owned production repositories. The user account `Garhy-tech` remains a temporary source owner only while repositories are transferred safely. `GARHY-TECH-1` currently exposes no repositories through the installed GitHub integration and must not become a second canonical owner.

This document is execution governance. It does not claim that a repository has moved unless GitHub reports the target full name after the transfer.

## Current inventory

| Repository | Current owner | Target | State |
| --- | --- | --- | --- |
| `gt-marketplace-wordpress` | `Garhy-tech` | `garhy-tech-hq` | Pending transfer |
| `garhy-gpt-oss-cloud` | `Garhy-tech` | `garhy-tech-hq` | Pending transfer |
| `garhy-tech-telegram-n8n` | `Garhy-tech` | `garhy-tech-hq` | Pending transfer |
| `-GT--MOSTAFA-AMIRA-WEDDING` | `Garhy-tech` | `garhy-tech-hq` | Pending transfer |
| `garhy-invite-mohamed-a-2026` | `Garhy-tech` | `garhy-tech-hq` | Pending transfer |
| `bank-transfer-card` | `garhy-tech-hq` | `garhy-tech-hq` | Ownership complete |
| `islam-khaled-lawyer-site` | `garhy-tech-hq` | `garhy-tech-hq` | Ownership complete |
| `ahmed-attia-bank-transfer-card` | `garhy-tech-hq` | `garhy-tech-hq` | Ownership complete |

Total accessible repositories: **8**. Already under canonical owner: **3**. Pending owner transfer: **5**. Accessible repositories under `GARHY-TECH-1`: **0**.

## Live integration findings

### Vercel Git-linked repositories

The live Vercel team currently has direct Git integration to the old owner for three repositories:

- `Garhy-tech/gt-marketplace-wordpress` → Vercel project `gt.one.store` (`prj_F4A5JOuIRx8b4wpezcnrayTE03jB`).
- `Garhy-tech/garhy-gpt-oss-cloud` → Vercel project `garhy-gpt-oss-cloud` (`prj_HU1CuB2UAPwbLqO9FhzQoGKHVRjm`).
- `Garhy-tech/garhy-invite-mohamed-a-2026` → Vercel project `garhy-invite-mohamed-a-2026-preview` (`prj_y7Vcmuh2Ar1pTBQv5rpleQkLcXhk`).

These three repositories must not be treated as transfer-complete until Vercel is re-linked to the new owner and Preview/Production behavior is re-verified.

`-GT--MOSTAFA-AMIRA-WEDDING` has an identified Vercel production project (`mostafa-amira-2026`) but the Vercel project currently reports no Git link. `garhy-tech-telegram-n8n` has no Vercel project in the current team inventory.

### GitHub Actions

- `gt-marketplace-wordpress`: extensive CI/CD and security workflow set.
- `garhy-gpt-oss-cloud`: 2 workflows.
- `garhy-tech-telegram-n8n`: 1 security workflow.
- `-GT--MOSTAFA-AMIRA-WEDDING`: 3 workflows.
- `garhy-invite-mohamed-a-2026`: no `.github/workflows` directory found on `main`.

### Secret references

The Marketplace workflow layer references at least:

- `VERCEL_TOKEN`
- `CLOUDFLARE_API_TOKEN`

No `secrets.*` workflow references were found by default-branch code search in the other four source-owner repositories. This is not equivalent to proving that no repository/environment secrets exist because the connected GitHub integration does not expose secret-value or secret-inventory endpoints.

### Hardcoded owner references

`gt-marketplace-wordpress` contains multiple `Garhy-tech/...` references. Some are immutable provenance/history records; others are operational configuration or documentation and need migration-time classification before the owner changes.

No `Garhy-tech/...` references were found by default-branch code search in the other four source-owner repositories.

### Main branch protection

All eight currently accessible repositories report `main` as unprotected in the branch metadata snapshot. This is a policy gap. The target policy requires PR-based changes, no force pushes, required CI/security checks, and review for production changes.

The current connector does not expose branch-protection/ruleset write operations. The private Marketplace repository also returned a GitHub plan restriction when attempting to read repository rulesets. Therefore branch protection is recorded as pending, not passed.

## Mandatory transfer gate

A repository may move only after all applicable checks are known and pass:

1. Source repository identity verified.
2. Target name unique and available.
3. Vercel Git integration reviewed.
4. GitHub Actions reviewed.
5. Repository/environment secret references reviewed.
6. Webhooks and installed apps reviewed.
7. Branch protection/ruleset plan reviewed.
8. Deploy hooks reviewed.
9. Production branch mapping reviewed.
10. Hardcoded owner references reviewed.
11. Rollback path recorded.
12. Post-transfer CI and production verification planned.

Unknown means **BLOCKED**, never PASS.

## Post-transfer verification contract

For every transferred repository:

1. GitHub reports the exact target full name under `garhy-tech-hq`.
2. Default branch remains `main` unless explicitly migrated.
3. Commit history, tags, branches, releases and open PR state are preserved.
4. GitHub Actions execute successfully from the target owner.
5. Required secrets/integrations are available without exposing values.
6. Vercel Git link points to the target owner when applicable.
7. Preview deployment succeeds when applicable.
8. Production deployment source mapping remains correct.
9. Runtime health remains unchanged or improves.
10. No production domain, data store, webhook consumer or deployment is orphaned.
11. Rollback route is documented and testable.
12. Only after all applicable checks pass is the ledger state changed to `CANONICAL_OWNER_PASS`.

## Current execution blocker

The connected GitHub tool can read repositories and perform code/branch/PR writes, but it does **not** provide a repository-transfer or repository-create action. It also does not provide repository-secret inventory, webhook inventory, or branch-protection write operations.

Therefore the safe automated state for the five source-owner repositories is **PENDING_TRANSFER / BLOCKED**, not a false completed migration. The machine-readable source of truth is `config/github-organization-migration.json`.
