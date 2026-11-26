# Applications — HΛW¥Λ × GΛRH¥ TΞCH

This directory contains the customer storefront and supporting GARHY applications. The public storefront identity is **HΛW¥Λ × GΛRH¥ TΞCH**; the canonical corporate name remains GARHY TECH.

## `storefront`

`apps/storefront` is the canonical TanStack Start storefront, tracked as ordinary Git files inside the canonical repository.

- Framework: TanStack Start and TanStack Router
- UI: React 19 SSR, Tailwind CSS v4 and Lightning CSS
- Application runtime/build target: Nitro with the Cloudflare deployment preset
- Localization: Arabic RTL by default, English LTR supported
- Commerce authority: GARHY Native Commerce server functions and PostgreSQL/Supabase
- Authentication: Supabase Auth
- Canonical storefront: `https://store.garhy.tech`

### Commerce ownership

The native commerce server and PostgreSQL `commerce_*` schema are authoritative for catalog, categories, brands, pricing, inventory, carts, shipping eligibility, checkout, orders and audit events. Inventory-sensitive writes and checkout must preserve their transactional and idempotency guarantees.

The browser must never receive privileged Supabase credentials or write directly to commerce tables. `SUPABASE_SERVICE_ROLE_KEY` remains server-only.

WordPress/WooCommerce files and deployment assets are retained as a legacy rollback boundary. They must not become new storefront runtime dependencies and must not be deleted until native cutover observation and explicit decommission approval are complete.

### Repository and build boundaries

- Canonical repository: `gar7y-tech/gt-marketplace-wordpress` (historical technical slug)
- Storefront source: `apps/storefront`
- The storefront is not a Git submodule.
- No build-time dependency on another GitHub repository is permitted.
- Generated route files remain generated; do not edit `src/routeTree.gen.ts` manually.
- Preserve deployment resource names and environment contracts until a coordinated migration has been reviewed.

## `email-worker`

`apps/email-worker` contains the GARHY transactional email Worker. It remains an independently deployed supporting application inside the monorepo, not a second storefront or a parallel commerce source of truth.

Keep Worker credentials server-side, preserve its own Cloudflare bindings and deployment ownership, and do not replace or recreate the approved brand assets.

## Legacy deployment assets

The root WordPress/WooCommerce stack, Docker assets, backup/restore tooling and historical integration tests remain available for rollback and migration validation. Their existence does not make them the target native storefront runtime.

Production domains, DNS, databases, migrations and deployment promotion remain separate release-controlled operations. Preview checks must preserve noindex/noarchive/no-store protections.
