# Headless Storefront Integration

## Decision

`Garhy-tech/gt-marketplace-wordpress` remains the primary repository and the authoritative project boundary.

- WordPress and WooCommerce own products, categories, pricing, inventory, customers, orders, coupons, shipping, payment configuration, and checkout state.
- The TanStack Start application is a headless storefront only.
- Vercel hosts only the TanStack application from `apps/storefront`.
- WordPress runs on the private production origin defined under `deploy/production`.
- Supabase remains a backend-only integration and audit layer; it must not become a second commerce source of truth.

## Target repository layout

```text
gt-marketplace-wordpress/
├── apps/
│   └── storefront/             # imported TanStack Start source
├── packages/
│   ├── api-client/             # shared WordPress/WooCommerce client contract
│   ├── shared-types/           # cross-application DTOs and schemas
│   └── design-system/          # optional shared storefront primitives
├── wp-content/                 # WordPress theme, plugins, and MU plugins
├── supabase/                   # backend-only integration
├── deploy/                     # WordPress and Vercel deployment documentation
└── tests/
```

## Import source

The historical Vercel deployment metadata identifies the original source as:

- repository: `Garhy-tech/GT-MARKETPLACE`
- branch: `enterprise-foundation`
- framework: TanStack Start

The source repository is not currently accessible through the connected GitHub installation. No generated replacement or reconstructed build output may be committed in its place. The original source and history must be restored or the GitHub App must be granted access before import.

Use `scripts/import-tanstack-storefront.sh` after access is restored. The import is intentionally history-preserving and targets `apps/storefront`.

## Runtime boundaries

### WordPress/WooCommerce

WordPress is the commerce backend and administrative control plane. Public access to the origin should be restricted through Cloudflare, and secrets must remain outside Git.

### TanStack Start

The storefront may render catalog, search, account, cart, and checkout experiences, but it must consume authoritative WordPress/WooCommerce APIs. It must not maintain independent product, price, stock, order, or promotion tables.

### API strategy

Start with:

1. WooCommerce Store API for catalog, cart, and supported checkout flows.
2. WordPress REST API for CMS content.
3. Narrow custom `gt-marketplace` endpoints for capabilities not safely covered by the standard APIs.

GraphQL may be introduced later only where measured query or composition benefits justify the additional security and operational surface.

## Security requirements

- Browser clients must never receive WooCommerce consumer secrets, WordPress application passwords, Supabase service-role keys, database credentials, HMAC secrets, or Cloudflare origin secrets.
- Server-side storefront requests must use scoped credentials and an explicit allowlist of origin hosts and paths.
- Cart and checkout requests require CSRF protection, strict cookie settings, origin validation, rate limiting, and replay-safe mutation handling.
- Personally identifiable information must not be copied into Supabase unless an approved data-minimization contract explicitly requires it.
- Production must use HTTPS only and must not expose the private WordPress origin directly.

## Delivery sequence

1. Restore access to `Garhy-tech/GT-MARKETPLACE` and verify `enterprise-foundation`.
2. Run the history-preserving subtree import into `apps/storefront`.
3. Audit the imported code for secrets, duplicate data stores, hard-coded catalog data, and incompatible deployment assumptions.
4. Add the WordPress/WooCommerce API client and shared contracts.
5. Implement catalog reads first, then cart, authentication, checkout, and account flows.
6. Configure Vercel with Root Directory `apps/storefront` and a preview deployment from `integration/tanstack-storefront`.
7. Complete end-to-end, accessibility, security, payment, webhook, cache, and rollback tests.
8. Promote the integration branch only after required CI and runtime validation pass.

## Production routing

Recommended public routing:

- `garhy.ai` and `www.garhy.ai`: TanStack storefront on Vercel.
- private WordPress origin: non-public hostname protected by Cloudflare Tunnel and origin restrictions.

DNS must not move until checkout, payment callbacks, transactional email, webhooks, authentication, cache invalidation, and rollback have passed production-like validation.
