# Storefront CI/CD — Cloudflare Workers Builds

**Production Worker:** `garhy-market-store`  
**Production hostname:** `store.garhy.tech`  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Production branch:** `main`  
**Root directory:** `apps/storefront`

## Correct deployment target

The canonical production configuration on `main` identifies this storefront as an SSR **Cloudflare Worker**, using Nitro's `cloudflare_module` preset and Worker name `garhy-market-store`. The connected Cloudflare Workers Builds integration also reports this Worker and a production deployment record.

The separate Cloudflare Pages integration for project `gt-marketplace-wordpress` posts `*.pages.dev` Preview links, but those links return HTTP 404 for this SSR storefront. A green Pages upload is not a successful storefront deployment. Do not change the production app to the Pages preset or promote a `pages.dev` preview as production.

## Workers Builds configuration

In Cloudflare Dashboard → **Workers & Pages → garhy-market-store → Settings → Builds**, confirm the connected repository, root directory and production branch. The checked-in build uses:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `apps/storefront` |
| Build command | `pnpm run ci` |
| Worker name | `garhy-market-store` |
| Nitro preset | `cloudflare_module` |
| Node.js | `24` |
| pnpm | `10.28.0` |

The repository's `ci` script restores required assets, provisions Wrangler v4 in the build environment, and invokes the verified Cloudflare Worker build. Keep the existing Cloudflare dashboard variables and bindings. Do not edit the production Worker name, compatibility settings, secrets, or custom domain as part of a preview repair.

Cloudflare Workers Builds controls build and deployment for this Worker. Do not create a second production deploy from GitHub Actions or Pages.

## Verification and release gate

The storefront's `build:cloudflare` command runs the project verification gate (asset restoration, typecheck, non-mutating Prettier/ESLint, and tests with test-only fixtures) before building Nitro with `NITRO_PRESET=cloudflare_module`.

For each commit:

1. Wait for the **Workers Builds** check, not just the Pages check.
2. Confirm the Worker build is `success` and the deployment is `deployed`; a failed build or `Not deployed` blocks acceptance.
3. Obtain the actual Worker Preview URL from the successful Workers Builds deployment/check. Do not use the unrelated `pages.dev` URL.
4. Probe the Preview root and key routes; 404, blank response, missing assets or unavailable preview is a failure.
5. Inspect in a real browser at desktop and mobile widths, Arabic RTL and English LTR. Check home, catalog, product, search, cart, checkout, contact, policy and auth routes, console/network, route transitions, accessibility, images and fonts.
6. Confirm the rendered brand is `HΛW¥Λ STORE` and retired `SUPER Store` copy is absent, including published database announcements.
7. If any check fails, repair, push a new commit, and repeat all gates on that exact head SHA.

Preview environments must use safe non-production bindings and must not create live orders, change inventory, trigger payments, or access production customer records.

## Production promotion

Do not merge until the latest Worker build and Preview are successful and visual QA is recorded. After an approved merge to `main`, verify the Cloudflare production deployment is tied to the exact merge SHA, reports success/deployed, and the live `https://store.garhy.tech/` returns HTTP 200 with current storefront assets and branding.

If production fails, roll back through the Cloudflare Worker deployment history to the last verified successful version. Do not alter DNS, payment configuration, production data, or secrets as a speculative fix.

## Current acceptance status

- User's screenshot confirms the Cloudflare Pages Preview URL returns **HTTP 404**.
- Cloudflare Pages check for commit `06ea5f5` was green, but the separate Workers Builds record for the production Worker `garhy-market-store` was **Failed / Not deployed** for that same commit.
- The source branch was temporarily switched to the Pages preset; that was inconsistent with the canonical production Worker configuration and is now being reverted.
- Latest corrective commits restore `cloudflare_module`, the production Worker name, and the original Wrangler provisioning step in `ci`.
- The current Worker deployment must now complete successfully and provide a valid Worker Preview before visual QA and production promotion.
- Production remains on `main`; no merge, DNS changes, payment/order actions, or production database mutations were made by this repair.
