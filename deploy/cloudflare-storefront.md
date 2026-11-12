# Cloudflare Workers Storefront Deployment

## Canonical target

- Repository: `gar7y-tech/gt-marketplace-wordpress`
- Application root: `apps/storefront`
- Worker: `garhy-market-store`
- Production branch: `main`
- Public hostname: `store.garhy.tech` (Cloudflare-managed custom domain)
- Runtime: TanStack Start + Cloudflare Vite plugin
- Package manager: pnpm 10.28.0
- Node.js: 24.x

Vercel is not part of the active storefront deployment path.

## Workers Builds settings

Configure the existing Worker build connection with these values:

| Setting | Production | Preview |
|---|---|---|
| Root directory | `apps/storefront` | `apps/storefront` |
| Build command | `pnpm run build` | `pnpm run build` |
| Deploy command | `pnpm exec wrangler deploy --keep-vars` | `pnpm exec wrangler preview` |
| Branch | `main` | Any non-production branch |
| Build cache | Enabled | Enabled |

Only paths under `apps/storefront/**` should trigger storefront builds. Workers Builds handles deployment and publishes Preview URLs; GitHub Actions performs quality checks and browser tests.

## Runtime isolation

The checked-in `wrangler.jsonc` is the source of truth for deployment-specific runtime settings. The deploy command uses `--keep-vars` to preserve existing dashboard-managed variables and secrets during the migration.

Production variables:

- `NODE_ENV=production`
- `GARHY_DEPLOYMENT_ENV=production`
- `GT_COMMERCE_CURRENCY=OMR`

Preview variables:

- `NODE_ENV=production`
- `GARHY_DEPLOYMENT_ENV=preview`
- `GT_COMMERCE_FIXTURE_MODE=1`
- `GT_COMMERCE_CURRENCY=OMR`

Preview configuration must not inherit production database secrets or bindings. Use clearly marked QA fixture data. The application rejects fixture mode when `GARHY_DEPLOYMENT_ENV=production`.

## Secrets

Keep `SUPABASE_URL` as a plain-text Worker runtime variable. Store the privileged service-role credential in the Cloudflare Worker Production secret store:

```bash
pnpm exec wrangler secret put SUPABASE_URL
pnpm exec wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

Do not pass these secrets as build variables. Do not use a `VITE_` prefix for privileged credentials. Browser-public Supabase configuration may use `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; these are intentionally public.

## Build and validation

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
pnpm exec wrangler preview
```

The CI gate validates the exact candidate source. Workers Builds creates the Cloudflare Preview for non-production branches.

Internal `/work` and `/invite` pages are served from the repository's static HTML through `public/_redirects`. The old external invitation rewrites are archived and are not redirected to Vercel; their destination must be migrated to Cloudflare before restoring those paths.

## Production release boundary

A successful Preview does not authorize a Production cutover. Before merging or deploying to `main`, require:

1. exact-SHA typecheck, lint, tests and production build;
2. browser and accessibility E2E;
3. verified Cloudflare Worker Preview URL and route smoke tests;
4. confirmed Worker Production secrets and bindings without exposing their values;
5. confirmation that `store.garhy.tech` remains attached to `garhy-market-store`;
6. explicit owner approval.

Do not change DNS, detach the custom domain, delete the existing Worker, or replace the active production deployment during Preview validation. Preserve the current deployment as the rollback anchor.
