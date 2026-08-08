# Architecture Decision: Vercel and the Production Domain

## Decision

Do not attach the production apex domain to the existing Vercel `gt-marketplace` project.

## Evidence

- The current repository is a traditional WordPress/PHP/WooCommerce application.
- WooCommerce is the declared commercial source of truth.
- The active Supabase project identifies `Garhy-tech/gt-marketplace-wordpress` as the canonical repository and `garhy.ai` as the canonical domain.
- The existing Vercel project is configured as a TanStack Start application, has no custom domain assigned, and its latest production deployment is blocked.
- The Git metadata on that Vercel project references an obsolete repository and branch that are not the current WordPress source.

## Production topology

```text
Visitor
  -> Cloudflare DNS, CDN, WAF, bot protection, rate limiting, TLS
  -> WordPress-capable origin
       -> WordPress + WooCommerce
       -> MySQL or MariaDB transactional database
       -> persistent uploads and object cache
       -> server-side Supabase integration using a secret key
  -> Supabase Postgres for integration links, webhook audit, checkpoints, and approved auxiliary services
```

## Vercel's allowed role

Vercel may be used later for a separately designed headless storefront, documentation site, status page, or maintenance page. A headless storefront must consume authenticated APIs while WooCommerce remains authoritative. It requires its own repository, deployment validation, environment isolation, cache policy, checkout testing, and rollback plan before receiving the production domain.

## Safe migration rule

Do not detach or delete the previous serving project, and do not change Cloudflare DNS, until the WordPress production origin is available through a restricted test hostname and all storefront, checkout, webhook, email, and administrative tests pass. Domain cutover is the final step, not the first.
