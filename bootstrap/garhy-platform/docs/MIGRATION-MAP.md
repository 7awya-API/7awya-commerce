# GARHY Platform Migration Map

Source inspected: `garhy-tech-hq/gt-marketplace-wordpress@feature/garhy-ecosystem-platform-20260827`.

| Legacy component | Target decision | Reason |
| --- | --- | --- |
| `apps/platform` | MIGRATE + REFACTOR -> `apps/platform` | Useful platform shell exists, but identity integration must be replaced with GARHY ID/OIDC. |
| `packages/auth` | MIGRATE + REFACTOR -> `packages/auth` | Keep reusable validation/contracts; remove direct-provider coupling from app code. |
| `packages/api-client` | MIGRATE + REFACTOR -> `packages/api-client` | Becomes typed client surface for `api.garhy.tech`. |
| `packages/design-system` | MIGRATE + REFACTOR -> `packages/design-system` | Shared visual foundation belongs in the platform repo. |
| `packages/shared-types` | MIGRATE + REFACTOR -> `packages/shared-types` | Cross-application types belong in the platform repo. |
| `apps/storefront` | KEEP in Marketplace | Marketplace is an independent product and must not be absorbed into the platform repo. |
| `packages/commerce-core` | KEEP in Marketplace for now | Commerce-specific behavior is not automatically a shared platform concern. |
| `apps/invite` | KEEP outside platform | Invite products remain independent services/apps. |
| `packages/event-engine` | AUDIT LATER | Extract only if multiple products prove a stable shared contract. |
| `apps/email-worker` | AUDIT / MIGRATION CANDIDATE | May fit `apps/shared-services`, but only after dependency/secrets/runtime audit. |
| `packages/studio-core` | KEEP with GARHY AI domain | Studio/Hana/AI capabilities belong to `garhy.ai`, not the GARHY TECH platform repo. |

## Identity migration gate

The legacy `apps/platform/src/auth-client.ts` performs browser-side Supabase OTP requests. That code is **not** copied into the canonical bootstrap. The future implementation must consume `id.garhy.tech` using OAuth2/OIDC with PKCE and centralized session/revocation policy.

## Cutover rule

Nothing is deleted from the legacy branch during bootstrap. Source components are migrated only after the new repository exists, compiles independently, and passes dependency/security review.