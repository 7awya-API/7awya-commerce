# Backend Hosting Not Yet Configured

The customer-facing TanStack Start storefront is now configured and runtime-validated on the existing Vercel project `gt-marketplace`. Do not create another Vercel project.

The WordPress/WooCommerce production origin is **not** provisioned yet. No production Linux host, live MariaDB runtime, remotely managed Cloudflare Tunnel hostname/token, off-host backup destination, production payment provider, or production shipping provider has been selected and validated.

## Current boundary

- Vercel hosts only `apps/storefront` from the canonical repository.
- `garhy.ai` and `www.garhy.ai` are reserved for the customer-facing storefront and must not be used as the WordPress origin.
- WordPress/WooCommerce requires a separate protected HTTPS origin hostname behind Cloudflare/origin controls.
- The actual origin hostname and credentials belong in deployment environment/secrets, not in Git.
- Production promotion remains blocked until real WooCommerce catalog, cart, shipping, checkout, order, payment callback/webhook, email, backup, and rollback tests pass against that origin.

## Next external dependency

Provision a Linux host capable of Docker Compose v2 and a remotely managed Cloudflare Tunnel. Then set `GT_SITE_URL` locally to the exact protected WordPress HTTPS origin before running the production-origin validation/deployment scripts.

Do not merge/promote the storefront to `main`, attach the public storefront domain, or remove the recovery repository solely because the Vercel platform gate passed.
