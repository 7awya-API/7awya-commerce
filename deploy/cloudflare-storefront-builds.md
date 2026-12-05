# Storefront CI/CD — Cloudflare Workers Builds

**Production Worker:** `garhy-market-store`  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Production branch:** `main`  
**Root directory:** `apps/storefront`

The storefront's Vite/Nitro configuration targets a Cloudflare Worker (`NITRO_PRESET=cloudflare_module` and Worker name `garhy-market-store`). Treat **Workers Builds** as the deployment authority. Do not describe or configure this SSR Worker as a static Cloudflare Pages site.

## Workers Builds configuration

In Cloudflare Dashboard → **Workers & Pages → garhy-market-store → Settings → Build**, verify the connected repository and the following commands. Do not change production routes, domains, secrets, or bindings as part of this CI/CD correction.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `apps/storefront` |
| Build command | `pnpm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |
| Node.js | `24` |
| pnpm | `10.28.0` from `packageManager` |

Workers Builds owns repository connection, branch controls, commands, and build-time secrets. The checked-in Vite/Nitro Worker configuration owns the Worker name, runtime compatibility, static assets and runtime settings. Confirm the effective generated Worker configuration and build logs before changing output paths.

## Preview URL contract — critical

Workers Builds previews are **Worker Preview URLs**, not necessarily `*.pages.dev` URLs. The Preview command must report a working preview URL to Workers Builds. Use the URL attached to the latest successful Preview check/comment or shown in the Worker dashboard.

A successful build status is not a successful preview. If a link returns HTTP 404, record it as a failed QA gate, inspect the Worker build/preview logs and generated asset binding, correct the configuration, push a new commit, and retest. Never circulate a stale or unverified URL as a working preview.

Workers Previews must use isolated/non-production bindings and secrets. They must not create production orders, alter inventory, trigger live payments, or read production customer data.

## Verification executed by the build

`pnpm run build` delegates to `build:cloudflare`, which runs:

1. Restore required brand assets.
2. Typecheck.
3. Prettier check and ESLint without rewriting tracked source.
4. Unit/contract tests using test-only fixture settings.
5. Cloudflare Nitro build with `NITRO_PRESET=cloudflare_module`.

Test fixture environment variables are scoped to the test command only; they are not applied to production build or runtime.

## Mandatory visual QA — during development and before promotion

For every changed commit, obtain the current Worker Preview URL and visually inspect the actual deployed build before continuing implementation. Re-open the updated Preview after each repair. A 404, blank page, missing assets, or unavailable Preview blocks approval.

At minimum inspect desktop and mobile, Arabic RTL and English LTR, route transitions, network requests, browser console, metadata, assets and accessibility. Confirm:

- Home, catalog, product, search, cart, checkout, contact, policy and auth routes load.
- No horizontal overflow, clipped navigation, broken image, hydration error or console exception.
- Customer-facing identity is `HΛW¥Λ STORE`; retired names do not appear in rendered copy, metadata or database-backed announcements.
- Keyboard navigation, focus visibility, labels and contrast remain usable.
- Preview has noindex behavior and isolated data bindings.

## Production promotion and rollback

Do not merge/promote until the latest commit's checks pass and visual QA is recorded. After merge, verify the production deployment's exact commit SHA, deployment status, live custom domain, key routes and current rendered branding. If production fails, roll back to the last verified successful Worker deployment using the Cloudflare dashboard; do not improvise a new deployment command or change DNS as a recovery shortcut.

## Current acceptance status

The user's reported Pages Preview returned HTTP 404. It is not accepted as a QA surface. The next valid Preview must be obtained from Workers Builds and verified against the latest PR head. Browser visual inspection and production promotion remain outstanding until that succeeds.
