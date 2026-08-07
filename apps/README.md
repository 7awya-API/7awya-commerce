# Applications

This directory contains deployable applications that belong to GT Marketplace but run independently from the WordPress origin.

## `storefront`

`apps/storefront` is currently a **Git submodule bridge** to the restored TanStack Start repository:

- source repository: `https://github.com/Garhy-tech/GT-MARKETPLACE.git`
- source branch: `enterprise-foundation`
- pinned historical commit: `515c75dc26aaedaba370531ad15a75e65b6240e9`
- historical commit message: `Initial enterprise foundation`

The bridge is intentional. It preserves the original TanStack Git history exactly while the WordPress repository remains the primary project and while GitHub Actions runner allocation is unavailable. The source repository is public over HTTPS, which keeps the submodule deployable by Vercel.

Do not move the submodule pointer to another commit without reviewing the source diff, dependency lockfiles, secrets, and storefront behavior.

## Final monorepo state

When a working Git runner or trusted local checkout is available, convert the bridge into a real subtree by running:

```bash
bash scripts/import-tanstack-storefront.sh
```

The script verifies the pinned source commit, removes the submodule bridge safely, and imports the source history under the same `apps/storefront` prefix using `git subtree`.

## Deployment boundary

Vercel must use `apps/storefront` as the project Root Directory. WordPress, WooCommerce, PHP, Docker, production backup tooling, and the private WordPress origin remain outside this directory and must not be deployed by Vercel.
