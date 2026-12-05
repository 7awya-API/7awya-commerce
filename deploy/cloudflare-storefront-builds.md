# Storefront CI/CD — Cloudflare Pages

**Cloudflare Pages project:** `gt-marketplace-wordpress`  
**Production hostname:** `store.garhy.tech`  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Production branch:** `main`  
**Root directory:** `apps/storefront`

The connected Cloudflare GitHub App identifies the deployment target as **Cloudflare Pages** and posts `*.gt-marketplace-wordpress.pages.dev` Preview URLs on pull requests. The storefront must therefore build with Nitro's **`cloudflare_pages` preset**. Do not build it with the `cloudflare_module` Workers preset while deploying it as a Pages project: that creates a different output structure and can produce a green upload with a Pages 404.

## Required Cloudflare Pages build settings

In Cloudflare Dashboard → **Workers & Pages → gt-marketplace-wordpress → Settings → Builds & deployments**, verify these exact settings for the existing Git-integrated Pages project:

| Setting | Required value |
|---|---|
| Production branch | `main` |
| Root directory | `apps/storefront` |
| Build command | `pnpm run build` |
| Build output directory | `dist` |
| Node.js build version | `24` |
| pnpm | `10.28.0` from `packageManager` |

The output directory is `dist` relative to the configured root directory `apps/storefront`. Pages Git integration performs branch Preview uploads and production uploads itself; do not add a separate `wrangler deploy`, `wrangler pages deploy`, or GitHub Actions deployment to this project.

**Do not change the existing production custom domain, runtime variables, secrets, bindings, or branch-control settings as part of this fix.** The current repository does not include a downloaded Wrangler Pages configuration, so the existing dashboard settings remain the source of those project-level runtime bindings. Only verify or correct the build output directory to `dist`.

## Build and output contract

`apps/storefront/package.json` routes `build` and `ci:cloudflare` through the same gate:

1. Restore required brand assets.
2. Run TypeScript checks.
3. Run Prettier in check-only mode and ESLint.
4. Run unit/contract tests with test-only fixture environment variables.
5. Build using `NITRO_PRESET=cloudflare_pages`.
6. Run `scripts/verify-cloudflare-pages-output.mjs`.

The final output verifier requires all of the following before the build exits successfully:

- `dist/_worker.js/index.js` — the Nitro SSR Pages Function entry.
- `dist/_routes.json` — the Cloudflare Pages routing manifest.
- A non-empty `dist` directory containing the Worker and public assets.

The build must fail if any of these are missing. This is specifically intended to prevent Cloudflare reporting a successful asset upload when the published Pages directory cannot serve the application.

## Preview and mandatory browser QA

Cloudflare Pages Git integration creates a Preview for the PR branch and posts its immutable and branch Preview URLs to the PR. Always obtain the latest URL from the latest Cloudflare check/comment; never reuse an older deployment URL after another commit is pushed.

For every code change:

1. Confirm the latest Cloudflare check refers to the exact PR head SHA.
2. Probe the Preview root and key routes; a 404, blank response, missing Worker, or missing assets is a failed deployment even when the upload check is green.
3. Open the deployed Preview in a real browser and inspect desktop and mobile layouts, Arabic RTL and English LTR, route transitions, images, fonts, network requests, browser console, and accessibility.
4. Fix observed issues, push the correction, and repeat the Preview check and browser inspection on the new commit.

At minimum verify Home, catalog, product, search, cart, checkout, contact, policies, and authentication routes. Confirm the visible brand is `HΛW¥Λ STORE`, retired `SUPER Store` copy is absent (including database-backed announcements), no horizontal overflow or clipped navigation exists, and keyboard focus/labels remain usable.

Preview deployments must use safe preview bindings and must not create production orders, alter inventory, trigger live payments, or read production customer data. Do not expose production secrets in the browser.

## Production promotion and rollback

Do not merge until the latest Preview passes route probes and visual QA, and all checks refer to the exact same latest commit. Merging to `main` triggers Cloudflare Pages production deployment.

After the merge, verify:

- Cloudflare reports the production deployment succeeded for the merge commit SHA.
- `https://store.garhy.tech/` returns HTTP 200 and renders the current storefront.
- The canonical name `HΛW¥Λ STORE` appears in the live page and the old announcement branding is absent.
- Key routes and static assets return successfully, and the browser console/network remain clean.

If production fails, stop promotion and restore the last verified successful Pages deployment through Cloudflare. Do not make speculative DNS, domain, secret, or database changes as a recovery shortcut.

## Current acceptance status

- A Cloudflare Pages check reported a successful upload for commit `44638c0`.
- Direct HTTP probing of that check's Preview URL returned **HTTP 404**. That is a failed acceptance result, despite the green upload check.
- The source branch is being corrected from the mismatched `cloudflare_module` preset to the proper `cloudflare_pages` preset and now verifies the Pages Worker entry and routes manifest before the upload step.
- The Pages dashboard's output directory must be `dist`; the current Browser QA gate must then be rerun against the newly generated Preview.
- Production has not been merged or promoted by this change.
