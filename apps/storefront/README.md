# HΛW¥A • S₮O₹Ξ

HΛW¥A storefront, technically maintained within the GARHY TECH marketplace platform. The application is bilingual (Arabic/English), supports RTL/LTR, and runs as an SSR application.

## Commerce authority

**GARHY native commerce backed by PostgreSQL/Supabase is the storefront's production commerce source of truth.**

The storefront uses server-only GARHY commerce functions and the authoritative `commerce_*` schema/RPCs for:

- product, category, brand, price and inventory reads;
- opaque cart tokens and server-side cart state;
- customer addresses and shipping-rate selection;
- transactional checkout, order creation and order snapshots;
- payment-method eligibility and commerce audit operations.

Supabase Auth owns customer identity and sessions. Browser code must never write directly to `commerce_*` tables or receive privileged credentials. PostgreSQL RPCs own inventory-sensitive writes and checkout invariants. WordPress/WooCommerce are retained only as legacy rollback/history assets during migration; do not introduce new storefront runtime dependencies on them or decommission them without explicit approval.

## Tech stack

| Concern               | Choice                                    |
| --------------------- | ----------------------------------------- |
| Framework             | TanStack Start + TanStack Router          |
| UI runtime            | React 19 SSR                              |
| Server bundle         | Nitro / Node server                       |
| Commerce              | GARHY native commerce + PostgreSQL/Supabase |
| Identity / data       | Supabase Auth + server-only PostgreSQL commerce |
| Styling               | Tailwind CSS v4 + Lightning CSS           |
| i18n                  | i18next / react-i18next, Arabic + English |
| Runtime               | Cloudflare Workers (Cloudflare Vite plugin + TanStack Start SSR) |
| Package manager       | pnpm                                      |

## Cloudflare deployment

The production storefront runs as the Cloudflare Worker `garhy-market-store`. TanStack Start is integrated through Cloudflare's official Vite plugin; the Nitro adapter is not used.

Cloudflare Workers Builds is the only storefront CI/CD runner. GitHub is used as the source repository and pull-request review surface; the storefront does not use GitHub Actions workflows.

Workers Builds settings for the existing Worker:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `apps/storefront` |
| Build command | `pnpm run ci` |
| Deploy command | `pnpm exec wrangler deploy --keep-vars` |
| Preview command | `pnpm exec wrangler preview` |
| Node.js | `24` |
| pnpm | `10.28.0` |

The repository's `wrangler.jsonc` declares Worker runtime settings and a separate Preview configuration. Preview requests use fixture commerce data and return an empty presentation payload; they must never read production presentation rows, mutate live inventory, create real orders, or invoke real payments.

Follow [the Cloudflare Workers runbook](../../deploy/cloudflare-storefront-builds.md) for the Worker Preview migration, environment isolation, visual QA and production release gates.

Available scripts:

```bash
pnpm run ci                  # assets, typecheck, non-mutating lint, tests and Worker build
pnpm run deploy              # local/manual Worker production deployment
pnpm run preview:worker      # create/update the current branch's Worker Preview
pnpm run cf-typegen          # generate Worker runtime types
```

## Local development

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm run dev
```

Before exercising commerce routes, configure the server-side WordPress/WooCommerce endpoint variables described below. Do not commit real secrets or `.env` files.

## Environment variables

### Legacy WordPress / WooCommerce — rollback only

The WordPress/WooCommerce deployment remains available as a rollback/history boundary during the native commerce migration. It is not a dependency of the active storefront runtime. Do not add new WooCommerce Store API calls or legacy endpoint variables to the storefront.

### Supabase — identity and native commerce

Server-side:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — privileged and server-only; never expose it to browser code.

Browser-safe authentication configuration:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The canonical GT Marketplace project also has a checked-in browser-public
fallback in `src/integrations/supabase/public-config.ts`. This contains only a
Supabase project URL and modern `sb_publishable_` key—never a service-role or
secret key—so `/auth` remains functional when a build system does not expose
`VITE_` values. Environment variables still take precedence for isolated
Previews.

The `SUPABASE_SERVICE_ROLE_KEY` must be stored only in deployment secrets/environment configuration. It must never use a `VITE_` prefix. All privileged reads and writes stay in server-only modules.

## Validation

```bash
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
```

The canonical repository also runs WordPress/PHP validation from the repository root.

## Runtime commerce contract

The commerce server functions are under `src/lib/api/`:

- `catalog.functions.ts` — native catalog, categories, brands, search and store currency;
- `cart.functions.ts` — opaque cart tokens, cart mutations, customer addresses and shipping rates;
- `checkout.functions.ts` — authenticated, rate-limited native checkout and order creation;
- `payment-methods.functions.ts` — native payment-method discovery and reviewed headless eligibility.

Third-party payment gateways are not treated as headless-compatible unless the WordPress integration explicitly opts them in through the project’s gateway-support filter/adapter contract.

## Repository model

This storefront is physically tracked inside the canonical repository at `apps/storefront/`. It is not a Git submodule and has no build-time dependency on the recovery repository.

`src/routeTree.gen.ts` is generated by TanStack Router and should not be edited manually.
