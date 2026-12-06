# Storefront CI/CD — Cloudflare Workers Builds

**Production Worker:** `garhy-market-store`  
**Production hostname:** `store.garhy.tech`  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Production branch:** `main`  
**Application root:** `apps/storefront`

## Deployment architecture

The storefront is an SSR TanStack Start application running on Cloudflare Workers. Use Cloudflare's official Vite plugin (`@cloudflare/vite-plugin`) and Wrangler. Do not use the Nitro Cloudflare adapter for this Vite application and do not deploy it as a static Pages project. The historical `*.pages.dev` Preview links were produced by a separate Pages integration and returned HTTP 404 for this Worker application.

GitHub is the source repository and review surface only. **Cloudflare Workers Builds owns storefront CI/CD.** The two storefront-specific GitHub Actions workflows were removed from this change. Do not restore them for build, preview, browser QA or deployment.

## Workers Builds settings

In Cloudflare Dashboard → **Workers & Pages → garhy-market-store → Settings → Builds**, configure or verify:

| Setting | Value |
|---|---|
| Connected repository | `gar7y-tech/gt-marketplace-wordpress` |
| Production branch | `main` |
| Root directory | `apps/storefront` |
| Build command | `pnpm run ci` |
| Deploy command | `pnpm exec wrangler deploy --keep-vars` |
| Preview command | `pnpm exec wrangler preview` |
| Build cache | Enabled |
| Node.js | `24` |
| pnpm | `10.28.0` |

Cloudflare Workers Builds stores Git connection, watched paths, commands, preview-build settings and build-time variables/secrets. `wrangler.jsonc` stores the Worker entry point, compatibility date, runtime variables and Preview base configuration. Keep the existing custom domain and production secrets unchanged.

## One-time Worker Previews setup

This Worker was connected to Workers Builds before the newer Worker Previews workflow. Existing Builds connections keep the legacy Preview behavior until the one-time **Set up Worker Previews** switch is completed.

In the Worker dashboard, open **Settings → Builds** and use the **Set up Worker Previews** banner. Review the Preview Base variables and bindings before switching. Then confirm the Preview command is `pnpm exec wrangler preview` (it must invoke Wrangler Preview 4.135.0 or later). This is a one-way change in Cloudflare's current workflow; do not switch until the Preview Base isolation shown below is reviewed.

## Runtime and data isolation

The checked-in `wrangler.jsonc` contains production values at the top level and non-production variables under `previews.vars`.

Production:
- `GARHY_DEPLOYMENT_ENV=production`
- `GT_RUNTIME_ENV=production`
- `GT_COMMERCE_CURRENCY=OMR`
- `NODE_ENV=production`

Worker Preview:
- `GARHY_DEPLOYMENT_ENV=preview`
- `GT_RUNTIME_ENV=preview`
- `GT_COMMERCE_FIXTURE_MODE=1`
- `GT_COMMERCE_CURRENCY=OMR`
- `NODE_ENV=production`

Do not copy the production `SUPABASE_SERVICE_ROLE_KEY` or production database bindings into Preview Base. The presentation service returns an empty preview presentation before making any Supabase request when both Preview markers and the fixture flag are set. Public commerce flows use in-memory fixture products/carts for Preview. Admin-only functions that require privileged secrets may be unavailable in Preview, which is preferable to using production customer or commerce data.

If a future Preview feature requires a backend, connect a separate staging project and store its secrets in the Preview Base secret store. Never store secret values in `wrangler.jsonc`, Git, Vite client variables, or this runbook.

## Build and verification gate

The Cloudflare Workers Builds build command runs `pnpm run ci`. That command:

1. Restores canonical brand assets.
2. Runs storefront typecheck.
3. Runs Prettier check-only and ESLint (no source rewriting).
4. Runs Node unit/contract tests using preview/test fixture flags.
5. Builds the TanStack Start Worker using the Cloudflare Vite plugin.

The deploy command then publishes the built Worker with `--keep-vars`, preserving dashboard-managed production variables and secrets. The Preview command creates an isolated Worker Preview for the current branch. Do not use the unrelated Pages Preview URLs.

## Visual QA at every change

For each development commit, use the Worker Preview URL reported by Wrangler/Workers Builds for that exact branch. After every correction, refresh/redeploy the Preview and inspect the new revision. A green build by itself is not a visual acceptance result.

Inspect a real browser at desktop and mobile widths, Arabic RTL and English LTR. At minimum verify:

- Home, catalog, product, search, cart, checkout, contact, policy and auth routes.
- No horizontal overflow, clipped navigation, broken image/font, or hydration exception.
- No failed JS/CSS/media request or console error.
- Correct page transitions and usable back navigation.
- Keyboard focus, labels, accessible names and sufficient contrast.
- Header/footer/announcement and product cards at mobile and desktop breakpoints.
- `HΛW¥Λ STORE` visible everywhere; legacy `SUPER Store` copy absent, including database-backed announcements (production reads normalized at render time; Preview shows safe fixture presentation).

Worker Preview URLs should use the Worker `workers.dev` host and include a noindex header. Do not use a Pages `pages.dev` URL for this SSR Worker.

## Production promotion

Do not merge/promote until:
1. Workers Builds reports the latest branch SHA as successfully built and deployed.
2. The exact Worker Preview URL returns the storefront (HTTP 200) and key routes pass smoke tests.
3. Browser visual QA passes desktop/mobile and RTL/LTR; console/network and accessibility checks are clean.
4. Production Worker secrets/bindings are confirmed present without revealing their values.
5. The custom domain `store.garhy.tech` remains attached to `garhy-market-store`.

After merge to `main`, Cloudflare Workers Builds runs the production build and deploy. Verify the Cloudflare production deployment is tied to the merge SHA and that `https://store.garhy.tech/` returns HTTP 200 with the new brand. Re-check key assets/routes and browser errors. Keep the last known-good Worker deployment available for rollback.

Do not change DNS, delete the existing Worker, change payment configuration, or mutate live commerce data as a shortcut to resolve a build/preview failure.

## Current remediation status

- A Cloudflare Pages integration was producing green `pages.dev` upload checks, but those preview URLs returned HTTP 404; this is not the application deployment path.
- Workers Builds' prior Worker record for commit `2ec3c1c` was `Failed / Not deployed`.
- This branch moves the application from the mismatched Nitro adapter to the official Cloudflare Vite plugin, adds the Wrangler Worker/Preview configuration, restores pinned Wrangler, and removes storefront GitHub Actions workflows.
- The next Cloudflare build must provide a successful Worker deployment and a real Worker Preview URL before visual QA or production promotion.
