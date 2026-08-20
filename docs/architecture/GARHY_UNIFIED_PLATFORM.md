# GARHY Unified Platform Architecture

## Objective

GARHY TECH operates as one platform, one canonical repository, and one public domain namespace.

- Canonical repository: `Garhy-tech/gt-marketplace-wordpress`
- Canonical public domain: `https://garhy.ai`
- Provider-specific Preview and rollback URLs are infrastructure details, not public product URLs.
- Existing production-like resources remain rollback anchors until same-SHA parity evidence proves the replacement.

## Public URL contract

| Surface | Canonical path |
| --- | --- |
| Platform home | `https://garhy.ai/` |
| Marketplace | `https://garhy.ai/catalog` |
| Portfolio / projects | `https://garhy.ai/work/<project-slug>` |
| GARHY INVITE events | `https://garhy.ai/invite/<event-slug>` |
| Account | `https://garhy.ai/account` |
| Admin | `https://garhy.ai/admin` |

No public navigation should expose temporary `*.vercel.app` URLs.

## Monorepo ownership model

```text
GARHY-TECH / gt-marketplace-wordpress
├── apps/
│   ├── storefront/              # garhy.ai web shell + marketplace UX
│   └── invite/                  # reusable GARHY INVITE application shell
├── packages/
│   └── event-engine/            # reusable invitation/event runtime
├── projects/
│   ├── invitations/
│   │   └── mostafa-amira-2026/  # flagship event configuration + immutable legacy source
│   └── automations/
│       └── telegram-publishing/ # sanitized n8n workflow source
├── infrastructure/
│   ├── platform/                # canonical resource inventory and lifecycle state
│   └── vercel/                  # provider deployment configuration only
├── wordpress/ or current WP root # commerce authority remains WordPress/WooCommerce
└── docs/
```

WordPress is not moved merely to make the tree aesthetically symmetric. A filesystem move is allowed only after every workflow, wp-env path, deployment script, package path, and rollback path has a proven replacement.

## Project taxonomy

Only real user-facing or internal product projects appear in the platform Project Registry.

1. `gt-marketplace` — Commerce.
2. `mostafa-amira-2026` — GARHY INVITE flagship experience.
3. `al-ra3d-tech-buraimi` — Client work; source must be recovered into the monorepo before its standalone Vercel project can be retired.
4. `garhy-telegram-automation` — Internal automation; only sanitized metadata/exports may be committed.

The following are infrastructure, not portfolio projects, and must never appear as work cards:

- `garhy-invite-v2-preview`
- `garhy-invite-rewrite-qa`
- `garhy-invite-v2-schema-probe`

## Data authority

### Commerce

WordPress + WooCommerce remain the commercial source of truth for product, catalog, cart, order, inventory, and checkout state. Supabase must not become a parallel commerce CRUD authority.

### Identity / application data

`GT-Marketplace` Supabase is the candidate canonical GARHY application/auth project. Its database is currently treated as immutable until the full schema and policies are successfully inspected.

### GARHY INVITE

`Mostafa-Amira-Wedding` Supabase remains the event-data rollback anchor. Migration into a canonical GARHY data plane, if chosen, must be additive and schema-isolated, preserve hashed invitation/pass semantics, and pass row-count, function, RLS, and behavioral parity checks before cutover.

One platform does not mean mixing unrelated authorization domains in the same tables. Consolidation must preserve least privilege and explicit schema ownership.

## Infrastructure lifecycle states

Every external resource has exactly one lifecycle state:

- `keep` — canonical or required rollback resource.
- `migration-source` — source being imported into the monorepo.
- `temporary-qa` — disposable only after replacement evidence exists.
- `retire-after-evidence` — known duplicate/legacy resource that cannot be removed until a named parity gate is green.
- `recover-source-before-consolidation` — deployed resource whose canonical source is not yet present in the monorepo.

Deletion based only on naming similarity is prohibited.

## Domain cutover contract

`garhy.ai` is the only canonical root domain. A final cutover is permitted only when all of the following are true on the same tested source SHA:

1. Repository, PHP, JS/TS, package, security, WordPress runtime, storefront browser, Invite parity, and platform Preview gates are green.
2. `/`, `/catalog`, `/work/*`, `/invite/*`, account/auth, and required static assets return the intended application.
3. Browser cache and CDN behavior are explicitly verified.
4. No customer-facing route depends on a temporary Vercel project alias.
5. The previous domain/origin mapping is recorded for rollback.
6. DNS/Cloudflare TTL and rollback values are recorded before any mutation.
7. Runtime error/warning queries are clean after cutover observation.

## Vercel target model

The preferred end state is one canonical GARHY web project for the unified web shell, with path-scoped builds or rewrites only when required by an app that cannot safely share the same runtime. Separate Vercel QA projects are temporary infrastructure and should be retired after evidence proves they are unnecessary.

A separate runtime may remain behind a `garhy.ai` path only when isolation is technically required; it must still be sourced from the canonical monorepo and exposed through the canonical domain.

## Supabase cleanup rules

- Never expose `service_role` keys in the browser or repository.
- Use publishable keys only where browser access is intended.
- RLS is mandatory for exposed tables.
- `SECURITY DEFINER` functions require explicit role grants, fixed `search_path`, input validation, and a documented reason for public execution.
- Foreign keys used by normal access paths require appropriate indexes.
- Event migration is additive first; destructive cleanup comes only after parity and rollback windows expire.

## Cloudflare / DNS

The current session does not have a Cloudflare account control-plane connector. Public `garhy.ai` is reachable, but DNS records cannot be safely inventoried or changed from account state here. Therefore Cloudflare mutation is a final cutover gate, not something to guess from public DNS behavior.

## Definition of clean

The platform is considered consolidated only when:

- one canonical repository owns all active source;
- every external resource maps to that repository or is an explicitly documented rollback dependency;
- every public project appears once in the Project Registry;
- provider QA resources are not presented as products;
- one canonical `garhy.ai` namespace is used for public links;
- no duplicate workflow, route, environment variable, credential reference, or deployment target owns the same responsibility;
- all release gates pass on one SHA;
- legacy resources are retired only after a reversible cutover.
