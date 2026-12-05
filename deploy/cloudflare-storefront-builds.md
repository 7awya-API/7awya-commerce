# Storefront CI/CD — Cloudflare Workers Builds

**Canonical target:** the existing Cloudflare Worker `garhy-market-store`  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Production branch:** `main`  
**Project root:** `apps/storefront`

This runbook supersedes the storefront deployment instructions in `deploy/vercel-storefront.md` for new storefront builds. It does not authorize changing the production hostname, DNS, Worker routes, or runtime secrets.

## Deployment model

Use Cloudflare **Workers Builds** as the storefront CI/CD runner. Do not use a GitHub Actions workflow to build or deploy the storefront.

- Push to `main`: Cloudflare runs the verification build and deploys the existing Worker.
- Push to a non-production branch / pull request: Cloudflare runs the same verification and creates or updates an isolated Worker Preview.
- Preview review: open the Cloudflare Preview URL in a real browser, inspect desktop and mobile layouts, Arabic RTL and English LTR, route transitions, network errors, and console errors. Preview URLs must never be treated as production.
- The repository's unrelated PHP, security, and platform release workflows remain separate; this migration is scoped to the storefront's build/deploy pipeline.

## One-time Cloudflare dashboard connection

Cloudflare Workers Builds Git settings are stored in Cloudflare, not in this repository. A repository commit cannot create or authorize this connection.

1. Open Cloudflare Dashboard → **Workers & Pages** → existing Worker **garhy-market-store** → **Settings → Builds**.
2. Inspect the existing Git connection, custom domains/routes, runtime variables, secrets, and bindings before changing anything.
3. Connect the GitHub repository `gar7y-tech/gt-marketplace-wordpress` using the Cloudflare Workers & Pages GitHub App. Grant access only to this repository.
4. Set the production branch to `main`, root directory to `apps/storefront`, and enable branch Preview builds.
5. Configure these commands:

   **Build command**
   ```bash
   corepack enable && pnpm install --frozen-lockfile && pnpm run ci:cloudflare
   ```

   **Deploy command**
   ```bash
   pnpm run deploy:cloudflare
   ```

   **Preview command**
   ```bash
   pnpm run preview:cloudflare
   ```

6. Set the Node build version to 24 and keep the pnpm version pinned by `apps/storefront/package.json` (`pnpm@10.28.0`). If the build runner needs more heap, set `NODE_OPTIONS=--max-old-space-size=4096` as a build variable.
7. Add build watch paths for `apps/storefront/**`, `packages/**`, and storefront deployment/configuration files. Do not rebuild this Worker for unrelated WordPress-only changes.
8. Keep runtime bindings and secret values in the Worker environment settings, not Workers Builds build variables. Do not print or copy secrets into this repository.

## Verification included in the Cloudflare build

`pnpm run ci:cloudflare` runs, in order:

1. Restore required brand assets from the repository's asset contract.
2. Typecheck.
3. Prettier check and ESLint without rewriting tracked source.
4. Unit/contract tests using explicit test-only fixture settings.
5. Build the Cloudflare Nitro module with `NITRO_PRESET=cloudflare_module`.

The test fixture environment is scoped to the test command. It is not applied to the production Worker build or runtime.

## Preview safety and visual QA

For each Preview, verify it is a separate preview deployment and not the production Worker URL. Configure Preview runtime bindings to use non-production services/data. Never expose the production Supabase service-role key, payment credentials, or live commerce secrets to a Preview unless a separate security review explicitly authorizes it.

Browser QA checklist:

- Home, catalog, product, search, cart, checkout, contact, policy and auth routes load.
- Desktop and mobile breakpoints have no horizontal overflow or clipped navigation.
- Arabic is RTL; English is LTR; switching locale preserves usable navigation.
- Canonical identity is `HΛW¥Λ STORE`; retired `SUPER Store` branding is absent from rendered pages and metadata.
- No uncaught browser console errors, failed first-party requests, broken brand assets, or hydration warnings.
- Forms and buttons are keyboard reachable; focus indicators and accessible names are present.
- Preview pages remain noindex and do not write to production orders, inventory, payments, or customer data.

## Rollback

A failed Cloudflare build must not promote the candidate. Use Cloudflare's previous successful Worker deployment/version to roll back. Do not edit DNS or detach the existing custom domain as part of CI migration.

## Status

The repository now contains the deterministic build/preview/deploy scripts. The Cloudflare Git integration, Preview configuration, and actual deployment status still require verification in the Cloudflare account dashboard; they are not editable through Git alone.
