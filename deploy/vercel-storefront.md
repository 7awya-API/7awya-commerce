# Vercel Storefront Deployment

## Project

Use the existing Vercel project `gt-marketplace` only for the TanStack Start storefront.

## Git configuration

- Repository: `Garhy-tech/gt-marketplace-wordpress`
- Preview branch: `integration/tanstack-storefront`
- Production branch: `main` after the integration is approved
- Root Directory: `apps/storefront`

Do not configure Vercel to build the repository root. The root contains WordPress, PHP, Docker, Supabase, tests, and deployment tooling that do not belong in the Vercel application bundle.

## Framework and build configuration

Use Vercel framework detection for **TanStack Start** with the first-party Nitro Vite plugin.

Required application configuration:

```ts
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { defineConfig } from 'vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';

export default defineConfig({
  plugins: [tanstackStart(), nitro(), viteReact()],
});
```

Vercel project settings must not override the framework with a static-site output directory.

Set:

- Framework Preset: `TanStack Start`
- Root Directory: `apps/storefront`
- Install Command: automatic
- Build Command: automatic
- Output Directory: empty / automatic

Do **not** set Output Directory to `dist`, `.output`, or `.output/public`. Nitro produces the Vercel function output and Vercel detects it automatically.

The historical deployment built successfully through both client and SSR compilation, then failed only because the project expected a directory named `dist`. That stale project-level override must be removed before the first preview deployment from this monorepo.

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

## Current blockers

1. The historical Vercel deployment points to `Garhy-tech/GT-MARKETPLACE` on `enterprise-foundation`, but the connected GitHub installation cannot currently access that repository.
2. The Vercel connector available in this environment supports inspection but does not expose write operations for Git repository, Root Directory, framework preset, or Output Directory settings.
3. GitHub Actions jobs are failing before runner allocation and return no executable steps or logs.

Vercel must not be reconnected to this monorepo until the original TanStack source is present at `apps/storefront`.
