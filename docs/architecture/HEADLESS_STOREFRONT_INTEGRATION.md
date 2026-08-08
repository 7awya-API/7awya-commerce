# Headless Storefront Integration

## Decision

`Garhy-tech/gt-marketplace-wordpress` is the canonical project repository.

- WordPress and WooCommerce own products, categories, pricing, inventory, customers, orders, coupons, shipping, payment configuration and checkout state.
- TanStack Start is the customer-facing headless storefront under `apps/storefront`.
- Vercel hosts only `apps/storefront`.
- WordPress runs on the protected production origin defined under `deploy/production`.
- Supabase is limited to explicitly approved secondary responsibilities and must not become a second commerce source of truth.

## Repository layout

```text
gt-marketplace-wordpress/
├── apps/
│   └── storefront/             # physically tracked TanStack Start application
├── packages/
│   ├── api-client/
│   ├── shared-types/
│   └── design-system/
├── wp-content/
├── supabase/
├── deploy/
└── tests/
```

`apps/storefront` is now a normal Git directory in the canonical repository. There is no `.gitmodules` dependency and no secondary application repository is required for checkout, build or deployment.

Physical consolidation commit:

`224856aa069fc7763f5f349addc3522837594007`

## Runtime boundaries

### WordPress/WooCommerce

WordPress is the commerce backend and administrative control plane. Public access to the origin should be restricted through Cloudflare/origin controls, and secrets must remain outside Git.

### TanStack Start

The storefront renders catalog, search, account, cart and checkout experiences while consuming authoritative WordPress/WooCommerce APIs. It must not maintain independent product, price, stock, order or promotion tables.

### API strategy

Use:

1. WooCommerce Store API for catalog, cart and supported checkout flows.
2. WordPress REST API for CMS content.
3. Narrow custom `gt-marketplace` endpoints only where the standard APIs do not safely expose the required capability.

GraphQL may be introduced later only where measured benefits justify its additional operational and security surface.

## Implemented commerce migration

The consolidated storefront now uses WooCommerce for:

- catalog/products/categories/brands and store currency;
- cart sessions and line-item mutations through Cart-Token;
- customer address synchronization;
- shipping-rate retrieval and selection;
- checkout/order creation;
- payment-method discovery and headless capability gating.

Third-party payment gateways require an explicit reviewed headless adapter before they can be exposed by the storefront.

## Security requirements

- Browser clients must never receive WooCommerce consumer secrets, WordPress application passwords, Supabase service-role keys, database credentials, HMAC secrets or Cloudflare origin secrets.
- Server-side storefront requests must use scoped credentials and allowlisted hosts/paths.
- Cart and checkout mutations require origin validation, CSRF/session protections, bounded retries and replay-safe handling.
- PII must not be copied into Supabase without an approved data-minimization contract.
- Production must use HTTPS only and must not expose the private WordPress origin directly.

## Validation status

Completed before physical consolidation:

- dependency installation;
- TypeScript typecheck;
- lint/Prettier validation;
- production TanStack/Vite build.

Vercel platform validation is complete on the canonical integration branch: the existing `gt-marketplace` project is linked to this repository, builds from `apps/storefront`, uses automatic TanStack/Nitro Vercel output, and passes protected Preview HTTP plus browser smoke tests.

Remaining before production promotion:

1. Provision the protected WordPress/WooCommerce HTTPS origin on an approved Linux host behind Cloudflare/origin controls.
2. Configure the verified WordPress/WooCommerce origin environment variables in Vercel without committing secrets.
3. Validate real catalog, cart, shipping, authentication, checkout, order creation, payment callbacks/webhooks, email, accessibility, caching, backups and rollback against that origin.
4. Resolve canonical private-repository GitHub Actions runner availability or establish an approved long-term equivalent CI path.
5. Attach the customer-facing domain and promote to `main` only after every remaining gate passes.

## Production routing

Recommended public routing:

- `garhy.ai` / `www.garhy.ai`: TanStack storefront on Vercel.
- protected WordPress origin: private/non-public hostname behind Cloudflare/origin restrictions.

DNS must not move until production-like checkout, payment callbacks, transactional email, webhooks, authentication, cache invalidation and rollback are validated.
