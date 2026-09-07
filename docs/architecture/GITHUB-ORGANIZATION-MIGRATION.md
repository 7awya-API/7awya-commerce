# GARHY GitHub Organization Consolidation v2

**Status:** OWNERSHIP COMPLETE — HARDENING PENDING  
**Snapshot:** 2026-09-06  
**Canonical organization:** `garhy-tech-hq`

## Decision

`garhy-tech-hq` is the sole canonical GitHub organization for the eight currently inventoried GARHY repositories.

The five repositories that were previously owned by the user account `Garhy-tech` were transferred manually and then verified through live GitHub repository reads. No repository is currently recorded under `GARHY-TECH-1`.

This document separates **ownership completion** from **security/integration hardening**. Ownership is 8/8. Branch protection, webhook/secret inventory, and post-transfer Vercel Git-trigger verification remain separate gates and are not falsely marked complete.

## Current inventory

| Repository | Current owner | Ownership state |
| --- | --- | --- |
| `gt-marketplace-wordpress` | `garhy-tech-hq` | PASS |
| `garhy-gpt-oss-cloud` | `garhy-tech-hq` | PASS |
| `garhy-tech-telegram-n8n` | `garhy-tech-hq` | PASS |
| `-GT--MOSTAFA-AMIRA-WEDDING` | `garhy-tech-hq` | PASS |
| `garhy-invite-mohamed-a-2026` | `garhy-tech-hq` | PASS |
| `bank-transfer-card` | `garhy-tech-hq` | PASS |
| `islam-khaled-lawyer-site` | `garhy-tech-hq` | PASS |
| `ahmed-attia-bank-transfer-card` | `garhy-tech-hq` | PASS |

Total accessible repositories: **8**. Under canonical owner: **8**. Pending owner transfer: **0**. Repositories under `GARHY-TECH-1`: **0**.

All eight were verified with `main` as the default branch and admin access available through the connected GitHub account.

## Vercel post-transfer state

The following Git-linked Vercel projects are still present and their latest observed deployments are `READY`:

- `gt.one.store` — `prj_F4A5JOuIRx8b4wpezcnrayTE03jB`
- `garhy-gpt-oss-cloud` — `prj_HU1CuB2UAPwbLqO9FhzQoGKHVRjm`
- `garhy-invite-mohamed-a-2026-preview` — `prj_y7Vcmuh2Ar1pTBQv5rpleQkLcXhk`

Project reachability and deployment readiness prove the projects were not deleted or immediately orphaned by the GitHub transfers. They do **not** by themselves prove that Vercel has already accepted the new GitHub namespace. A fresh Preview trigger from each transferred repository is still required before that integration gate can be marked PASS.

The remaining Vercel mappings are retained in the machine-readable ledger, including `mostafa-amira-2026`, `bank-transfer-card`, `islam-khaled-lawyer-site`, and `ahmed-attia-bank-transfer-card`.

## CI post-transfer retest

The first PR created after the ownership transfer encountered a GitHub Actions `startup_failure` while the organization payment authorization was failing. The payment authorization was then repaired by the organization owner. Because that failed run cannot be retried, a new commit on the same PR is used as the clean post-payment CI trigger. This condition is not considered resolved until a fresh workflow run starts and completes normally.

A second clean trigger was issued after the payment warning disappeared from the organization billing page, so CI and Vercel can be verified against a settled post-payment state.

## Remaining hardening

Ownership completion does not remove these pending controls:

1. Enable branch protection or organization/repository rulesets for `main`.
2. Require pull requests for production changes and block force pushes.
3. Require CI and security checks before merge.
4. Require review for production-sensitive changes.
5. Verify post-transfer Vercel Preview triggers for the three previously Git-linked projects.
6. Verify repository/environment secret inventory without exposing secret values.
7. Verify webhooks and installed apps after the owner change.

Unknown or unverified integration state remains **PENDING**, never PASS.

## Ownership verification contract

The ownership objective is complete only while all of the following remain true:

1. Exactly eight inventoried repositories are present.
2. Every repository full name starts with `garhy-tech-hq/`.
3. Every repository target full name equals its current full name.
4. Every repository is recorded as `CANONICAL_OWNER_PASS`.
5. Every default branch is `main`.
6. Admin access remains verified.
7. Pending owner transfers remain zero.
8. `GARHY-TECH-1` remains outside the canonical ownership path.

The machine-readable source of truth is `config/github-organization-migration.json`, enforced by `scripts/ci/validate-github-organization-migration.mjs`.
