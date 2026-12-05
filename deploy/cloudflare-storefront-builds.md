# Storefront CI/CD — Cloudflare Pages

**Cloudflare project:** `gt-marketplace-wordpress`  
**Repository:** `gar7y-tech/gt-marketplace-wordpress`  
**Production branch:** `main`  
**Root directory:** `apps/storefront`

Cloudflare Pages Git integration is already connected: the Cloudflare GitHub App reported a successful deployment and generated a branch Preview URL for this PR. Use that Cloudflare Preview as the visual review surface; do not use a GitHub Actions Quick Tunnel or TinyFish for this workflow.

## Deployment model

- Cloudflare Pages builds and deploys commits from the connected repository.
- `main` is the production branch; feature branches and pull requests receive isolated `pages.dev` Preview deployments.
- Cloudflare's deployment check is the storefront deploy/preview status.
- The storefront build script now runs verification before producing the Cloudflare-targeted Nitro bundle.
- Keep unrelated PHP, security, and platform release workflows separate; this migration is specifically for storefront build and deployment.

## Cloudflare Pages build settings

In Cloudflare Dashboard → **Workers & Pages → gt-marketplace-wordpress → Settings → Builds & deployments**, verify these settings without changing the existing production domain or DNS:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `apps/storefront` |
| Build command | `pnpm run build` |
| Node.js build version | `24` |
| pnpm | `10.28.0` from packageManager |
| Build variables | `NODE_OPTIONS=--max-old-space-size=4096` only if needed |

**Build output directory:** retain the project's current validated Cloudflare Pages output directory. Do not guess or replace it with `dist`, `.output`, or `.output/public` until the Cloudflare deployment log confirms which directory the connected project expects. The existing successful Cloudflare deployment is the baseline.

Enable Preview deployments for pull requests and custom branches. Use watch paths for `apps/storefront/**`, `packages/**`, and the storefront deployment/configuration files so unrelated repository changes do not trigger this site.

## Checks included in the Cloudflare build

`pnpm run build` now delegates to `build:cloudflare`, which runs:

1. Restore required brand assets.
2. Typecheck.
3. Prettier check and ESLint without rewriting tracked source.
4. Unit/contract tests using test-only fixture settings.
5. Cloudflare Nitro build with `NITRO_PRESET=cloudflare_module`.

The test fixture environment is scoped to the test command. It is not applied to the production build or runtime.

## Preview and browser visual QA

For every changed storefront branch, open the **Cloudflare Pages Preview URL** shown in the GitHub Cloudflare deployment check. Verify it is the branch deployment and not the production domain.

Review desktop and mobile layouts, Arabic RTL and English LTR, route transitions, network errors, console errors, metadata, assets and accessibility. Confirm:

- Home, catalog, product, search, cart, checkout, contact, policy and auth routes load.
- No horizontal overflow, clipped navigation, broken image or hydration/console errors.
- The canonical name is `HΛW¥Λ STORE` and retired `SUPER Store` branding is absent from rendered content and metadata.
- Keyboard navigation, focus visibility, labels and contrast remain usable.
- Preview runtime bindings use non-production services/data; preview must not create production orders, alter inventory, trigger live payments, or access production customer data.
- Preview pages remain noindex.

## Rollback and production safety

A failed Cloudflare build must not be promoted. Use Cloudflare Pages' last successful production deployment for rollback. Do not change the custom domain, DNS, Worker routes, or runtime secrets as part of this CI migration.

## Status

Cloudflare Pages Git integration and PR Preview deployment are confirmed by the Cloudflare check on the current draft PR. The repository build scripts and runbook have been prepared. The exact Pages output-directory setting and a visual browser inspection still require access to the Cloudflare deployment details and a connected browser session.
