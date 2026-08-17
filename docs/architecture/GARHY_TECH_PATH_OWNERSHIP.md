# GARHY TECH Path and Deployment Ownership

This map defines transitional boundaries. A target path is not authorization to move current files or deploy a product.

## Current paths that remain stable

| Path | Runtime owner | Deployment owner | Change impact |
|---|---|---|---|
| `.wp-env.json` | WordPress runtime QA | GitHub Actions / wp-env | WordPress runtime validation |
| `wp-content/themes/gt-marketplace-theme/**` | GT Marketplace presentation | WordPress pipeline | Theme, storefront, accessibility, RTL/LTR, runtime E2E |
| `wp-content/plugins/gt-marketplace-core/**` | GT Marketplace domain adapters | WordPress pipeline | PHP, security, WooCommerce contracts, runtime E2E |
| `wp-content/mu-plugins/**` | WordPress security policy | WordPress pipeline | Security baseline and runtime E2E |
| `deploy/production/**` | WordPress production infrastructure | WordPress production pipeline | Production security, packaging, backup, restore, deployment |
| `services/gtbot-copilot/**` | Optional GT BOT language bridge | Independent private bridge | Bridge security and fallback contract; no storefront production deployment |
| `apps/email-worker/**` | Transactional email worker | Independent worker pipeline | Worker-only validation/deployment |
| `apps/storefront/**` | Existing headless storefront source | No current production authorization in this ADR | Existing checks only; activation requires a separate ADR |
| `packages/api-client/**` | Existing storefront integration package | Affected consumers | Storefront contract checks |
| `packages/design-system/**` | Existing shared presentation package | Affected consumers | Consumer-specific checks |
| `packages/shared-types/**` | Existing shared contracts | Affected consumers | Consumer-specific checks |
| `supabase/**` | Existing GT Marketplace secondary services | GT Marketplace Supabase pipeline | Supabase Edge checks only when affected |

## Reserved target boundaries for later phases

| Target path | Intended owner | Deployment owner | Creation gate |
|---|---|---|---|
| `apps/invite/**` | Generic GARHY INVITE application shell | GARHY INVITE Vercel project | Exact legacy import and parity manifest |
| `apps/invite-studio/**` | Future invitation administration product | Independent future deployment | Separate product/security ADR |
| `projects/invitations/mostafa-amira-2026/**` | Event-specific configuration, copy, theme, and verified media | GARHY INVITE build only | V2 parity established before extraction |
| `packages/event-engine/**` | Lifecycle and reusable event logic | Affected Invite applications | Tests plus one verified consumer |
| `packages/invitation-themes/**` | Reusable invitation theme contracts | Affected Invite applications | Theme contract and visual parity tests |
| `packages/rsvp/**` | RSVP client/domain contracts | Affected Invite applications | Supabase RPC contract tests |
| `packages/guest-pass/**` | Guest-pass contracts | Affected Invite applications | Threat model and verification design |
| `packages/i18n/**` | Reusable Arabic/English locale behavior | Affected applications | RTL/LTR and copy parity tests |
| `packages/analytics/**` | Data-minimized analytics abstraction | Affected applications | Event schema and retention approval |
| `infrastructure/supabase/invite/**` | GARHY INVITE database source | Supabase project `zuvcvsrmrhgybgwkuvfo` | Live migration reconciliation and recovery rehearsal |
| `infrastructure/vercel/invite/**` | GARHY INVITE build/deployment contract | Existing Invite Vercel project | Isolated Preview validation |
| `docs/adr/**` or `docs/architecture/ADR-*` | Architecture decisions | None | Reviewable decision record |

## CI isolation rules

1. WordPress-only changes must not deploy GARHY INVITE.
2. Invite-only changes must not deploy or package GT Marketplace WordPress.
3. A shared-package change runs only its declared consumers.
4. Security and repository-policy checks remain active across products.
5. Existing workflows remain until replacement workflows pass against the same source SHA.
6. Root `vercel.json` and `.vercel` remain prohibited; GARHY INVITE Vercel configuration must be app-scoped when introduced.
7. Documentation-only Phase 1 changes do not authorize any production workflow.

## Authority conflicts

When historical documents disagree with this map, the newer approved ADR controls migration work. Historical files remain available for audit and must not be deleted merely to remove the conflict.
