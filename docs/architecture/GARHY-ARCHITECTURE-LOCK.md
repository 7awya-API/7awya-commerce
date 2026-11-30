# GARHY Ecosystem Architecture Lock v1

**Status:** LOCKED  
**Effective date:** 2026-09-06  
**Authority:** GARHY TECH architecture baseline  
**Change policy:** Any change to this document requires an explicit architecture PR describing the migration, rollback, domain impact, identity impact, data impact, and production verification plan.

## 1. Purpose

This document fixes the canonical boundaries of the GARHY ecosystem. It exists to prevent duplicate products, conflicting domain ownership, accidental cross-brand deployment, duplicated authentication systems, and destructive infrastructure cleanup before a verified replacement exists.

## 2. Canonical platform map

| Surface | Canonical responsibility | Must not become |
| --- | --- | --- |
| `garhy.tech` | GARHY TECH corporate website, company identity, products, developers, customers, platform entrypoint | GΛRHY Λi product clone or marketplace clone |
| `www.garhy.tech` | Redirect/alias to canonical `garhy.tech` | Independent application |
| `app.garhy.tech` | GARHY Control Center | Public marketing site |
| `id.garhy.tech` | Central GARHY Identity, SSO, OAuth 2.0 / OIDC issuer | Per-product duplicated auth UI/business logic |
| `api.garhy.tech` | Shared GARHY platform APIs and service gateway | Uncontrolled product-specific monolith |
| `garhy.ai` | GΛRHY Λi: HΛNΛ Λi, agents, AI Studio, automation, AI APIs | GT Marketplace or GARHY TECH corporate clone |
| `www.garhy.ai` | Redirect/alias to canonical `garhy.ai` | Independent application |

## 3. Brand and product separation

### GARHY TECH

`garhy.tech` owns the corporate and platform identity of GARHY TECH. It may present links and product discovery for GΛRHY Λi, Marketplace, invites, banking utilities, automation, and other services, but it must not duplicate those products as separate copies.

### GΛRHY Λi

`garhy.ai` owns AI-facing products and services including HΛNΛ Λi, agents, model tooling, AI Studio, automation interfaces, and AI APIs. It must not host GT Marketplace as its canonical application.

### Marketplace

GT Marketplace remains a separate product/application. It may consume shared GARHY packages, identity, design system, APIs, observability, and infrastructure standards, but it must not own `garhy.ai` or `www.garhy.ai` after the verified GΛRHY Λi cutover.

## 4. Repository strategy

GARHY uses a **hybrid repository strategy**.

- Shared platform capabilities belong in the future canonical repository `garhy-platform`.
- Products that need independent release cadence, data boundaries, or operational isolation remain independent repositories.
- Repositories must be classified as one of: `KEEP`, `REFACTOR`, `MERGE`, `MIGRATE`, `ARCHIVE`, `DELETE-CANDIDATE`.
- `DELETE-CANDIDATE` never means immediate deletion. Deletion requires verified replacement, dependency review, production verification, rollback evidence, and explicit cleanup execution.
- No mass merge of all repositories into one monorepo is permitted merely for visual consolidation.

## 5. Canonical GitHub organization target

The long-term canonical organization target is:

`garhy-tech-hq`

Repository transfer is a migration operation, not a naming cleanup. Before each transfer, verify:

1. Vercel Git integration.
2. GitHub Actions.
3. Repository and environment secrets.
4. Webhooks and apps.
5. Branch protections/rulesets.
6. Deploy hooks.
7. Production branch mapping.
8. External integrations.
9. Rollback path.

Until the canonical platform repository is created, this repository may temporarily carry ecosystem governance documents. That does **not** make GT Marketplace the owner of the wider GARHY architecture.

## 6. Identity architecture

`id.garhy.tech` is the future canonical identity boundary.

Required direction:

- OAuth 2.0
- OpenID Connect
- Authorization Code + PKCE where applicable
- MFA
- Passkeys/WebAuthn where supported
- Session management and revocation
- RBAC/authorization policy
- Audit logging
- Trusted redirect URI registry
- Cross-application SSO without sharing insecure cookies across unrelated apex domains

Existing product authentication may remain during migration, but no new product-specific authentication architecture should be introduced without an explicit exception.

## 7. Domain ownership rules

1. A canonical apex domain may have one production owner at a time.
2. Domain reassignment must be staged: build replacement -> deploy -> verify -> attach/cut over -> verify TLS/HTTP/redirects -> detach obsolete owner.
3. Never detach a live canonical domain before the replacement has passed production verification.
4. `garhy.ai` and `www.garhy.ai` are reserved exclusively for GΛRHY Λi.
5. `garhy.tech` and `www.garhy.tech` are reserved exclusively for GARHY TECH corporate/platform entry.
6. Product-specific domains/subdomains must be documented before production use.

## 8. Production and cleanup safety gate

No production project, deployment, domain, DNS record, database, storage bucket, secret, webhook, or repository may be destructively removed unless all applicable checks pass:

1. Source ownership verified.
2. Canonical production replacement verified.
3. Domain mapping verified.
4. Database/data ownership verified.
5. Backup/recovery verified where applicable.
6. Rollback path verified.
7. Dependency graph reviewed.
8. Traffic/consumer impact reviewed.
9. CI/CD verified.
10. Environment/secrets mapping verified.
11. Observability/health verified.
12. Final deletion target uniquely identified.

If any required item is unknown, cleanup status remains `BLOCKED`.

## 9. Shared platform direction

The future `garhy-platform` repository is expected to provide shared capabilities such as:

- platform shell
- control center
- developer/customer surfaces
- auth client/integration
- design system
- API client
- shared types
- observability
- security utilities
- analytics integration
- configuration standards

Shared packages must not erase product boundaries or force unrelated data stores and deployment lifecycles into one service.

## 10. Control Center boundary

`app.garhy.tech` is the canonical operational control surface for the GARHY ecosystem. Its target modules include projects, repositories, applications, GitHub, Vercel, Cloudflare, Supabase, domains, DNS, SSL, deployments, environments, databases, storage, AI services, automation, users, customers, analytics, logs, security, incidents, and production health.

Control Center is an operational plane, not the public corporate website and not GΛRHY Λi.

## 11. Architecture invariants

The following are prohibited without an approved architecture migration:

- Making `garhy.tech` and `garhy.ai` copies of the same site.
- Assigning GΛRHY Λi apex domains to Marketplace as the intended final state.
- Creating another central identity issuer outside `id.garhy.tech` as the intended final state.
- Creating a second canonical control center.
- Deleting an apparently duplicate project solely because its name looks obsolete.
- Blindly merging repositories with different security, data, or release boundaries.
- Claiming `PASS` for a production surface without direct verification.

## 12. Current known migration exception

At the time this lock is established, `garhy.ai` / `www.garhy.ai` are known to be associated with the GT Marketplace Vercel project. This is a **temporary migration conflict**, not the target architecture.

It must be resolved only after a verified GΛRHY Λi production replacement is ready, so the cutover can be performed without avoidable downtime.

## 13. Completion criterion for Architecture Lock

Phase 1 is considered complete when:

- this architecture decision is committed to the default branch;
- the machine-readable architecture lock is committed alongside it;
- future implementation work references these boundaries;
- conflicting production state is tracked as migration work rather than accepted as target architecture.

---

**Canonical rule:** GARHY TECH is the company/platform. GΛRHY Λi is the AI product platform. They share standards and identity, not duplicated websites.