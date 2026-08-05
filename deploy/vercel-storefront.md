# Vercel Storefront Deployment

## Project

Use the existing Vercel project `gt-marketplace` only for the TanStack Start storefront.

## Git configuration

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` after the integration is approved
- Root Directory: `apps/storefront`

Do not configure Vercel to build the repository root. The root contains WordPress, PHP, Docker, Supabase, tests, and deployment tooling that do not belong in the Vercel application bundle.

## Build configuration

The exact install, build, output, and runtime settings must be read from the restored TanStack application's `package.json` and framework configuration. Do not guess or overwrite them before the original source is imported.

Expected framework detection: TanStack Start.

## Environment contract

Create environment variables only after the imported application has been audited. Recommended names:

```text
GT_WORDPRESS_ORIGIN
GT_WORDPRESS_API_BASE
GT_WOOCOMMERCE_STORE_API_BASE
GT_PUBLIC_SITE_URL
GT_ALLOWED_ORIGIN_HOSTS
```

Secrets must be server-only and must never use a public client prefix. WooCommerce consumer secrets, WordPress application passwords, Supabase service-role keys, database credentials, webhook secrets, and Cloudflare origin credentials must not be exposed to browser bundles.

## Promotion gate

The custom domain must not be attached to the new deployment until all of the following pass:

- storefront build and type checks;
- WordPress/WooCommerce API integration tests;
- catalog, cart, authentication, checkout, payment callback, and order tests;
- RTL/LTR and accessibility review;
- cache and invalidation tests;
- security and secret scanning;
- preview rollback test;
- private-origin and Cloudflare validation.

## Current blocker

The historical Vercel deployment points to `Garhy-tech/GT-MARKETPLACE` on `enterprise-foundation`, but the connected GitHub installation cannot currently access that repository. Vercel must not be reconnected to this monorepo until the original TanStack source is present at `apps/storefront`.
