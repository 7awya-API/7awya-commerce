# GARHY«GT»TECH Storefront

TanStack Start storefront for GT Marketplace. The application is bilingual (Arabic/English), supports RTL/LTR, and runs as an SSR application.

## Commerce authority

**WordPress + WooCommerce is the only commerce source of truth.**

The storefront uses WooCommerce for:

- products, categories, brands, prices, and inventory;
- cart state and WooCommerce Cart Tokens;
- billing and shipping addresses;
- shipping packages, rates, and selected methods;
- checkout and real WooCommerce order creation;
- payment-method discovery and headless gateway eligibility.

Supabase is not a parallel commerce database. It may be used for authentication, authorization, account-support features, and backend integration/audit functions that do not become authoritative for commerce data.

## Tech stack

| Concern               | Choice                                    |
| --------------------- | ----------------------------------------- |
| Framework             | TanStack Start + TanStack Router          |
| UI runtime            | React 19 SSR                              |
| Server bundle         | Nitro / Node server                       |
| Commerce              | WordPress + WooCommerce Store API         |
| Auth/support services | Supabase where explicitly required        |
| Styling               | Tailwind CSS v4 + Lightning CSS           |
| i18n                  | i18next / react-i18next, Arabic + English |
| Runtime               | Cloudflare Pages Functions (Nitro SSR)     |
| Package manager       | pnpm                                      |

## Cloudflare deployment

The production storefront SSR service is the Cloudflare Worker **`garhy-market-store`**. Its Vite/Nitro configuration uses `NITRO_PRESET=cloudflare_module` and the matching Worker name.

The `*.pages.dev` Preview deployment is a separate Cloudflare Pages integration and has returned HTTP 404 for this SSR storefront. Do not treat its green Pages upload as a production acceptance signal or change this app to the Pages Functions preset.

Cloudflare Workers Builds owns deployment of `garhy-market-store`; preserve its dashboard-managed variables and bindings. GitHub Actions must not deploy this Worker. Do not change the production domain, secrets, or runtime bindings.

Follow [the Cloudflare Worker runbook](../../deploy/cloudflare-storefront-builds.md) for the actual Worker build/deploy configuration and Preview QA.

Available scripts:

```bash
pnpm run build               # checks + Cloudflare module Worker SSR build
pnpm run ci                  # restore assets, provide Wrangler, then verify/build
pnpm run verify:cloudflare   # typecheck, lint, and unit/contract tests
```

Workers Builds deployment and its actual Worker Preview must be successful and visually verified before production promotion.

## Local development

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm run dev
```

Before exercising commerce routes, configure the server-side WordPress/WooCommerce endpoint variables described below. Do not commit real secrets or `.env` files.

## Environment variables

### WordPress / WooCommerce — server-side

Use one of these endpoint configurations:

- `GT_WOOCOMMERCE_STORE_API_BASE` — explicit WooCommerce Store API base, for example the site-specific `/wp-json/wc/store/v1` base.
- `GT_WORDPRESS_ORIGIN` — WordPress origin; the storefront derives `/wp-json/wc/store/v1` from it when an explicit Store API base is not supplied.
- `GT_WORDPRESS_API_BASE` — optional explicit WordPress REST base used by custom GT Marketplace REST endpoints such as payment-method discovery.

Production WordPress/WooCommerce endpoints must use HTTPS. These values identify the backend endpoint; WooCommerce consumer secrets are not required by the public Store API flows implemented here.

### Supabase — only where required by non-commerce features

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

The `SUPABASE_SERVICE_ROLE_KEY` must be stored only in deployment secrets/environment configuration. It must never use a `VITE_` prefix.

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

- `catalog.functions.ts` — WooCommerce products, categories, brands, and store currency;
- `cart.functions.ts` — Cart Token, cart mutations, customer addresses, real shipping rates;
- `checkout.functions.ts` — WooCommerce checkout and real order creation;
- `payment-methods.functions.ts` — GT Marketplace WordPress endpoint for gateway discovery and explicit headless eligibility.

Third-party payment gateways are not treated as headless-compatible unless the WordPress integration explicitly opts them in through the project’s gateway-support filter/adapter contract.

## Repository model

This storefront is physically tracked inside the canonical repository at `apps/storefront/`. It is not a Git submodule and has no build-time dependency on the recovery repository.

`src/routeTree.gen.ts` is generated by TanStack Router and should not be edited manually.
