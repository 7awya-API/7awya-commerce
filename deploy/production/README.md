# GT Marketplace Production Origin

This stack deploys the current repository as a traditional WordPress and WooCommerce origin. It does not publish a host port. Public traffic enters only through a remotely managed Cloudflare Tunnel.

## Fixed application versions

- WordPress: `7.0.2`, PHP `8.2`, Apache variant.
- WooCommerce: `10.9.4`, acquired from the official WordPress.org distribution and locally checksummed before build.
- MariaDB: `11.4.12-noble`.
- WP-CLI: `2.12.0`, PHP `8.2`.
- cloudflared: `2026.7.3`.

The custom theme, core plugin, must-use security plugin, and WooCommerce release are copied into the image. Dashboard file modification and automatic application updates are disabled. Updates require a reviewed image rebuild.

## Security topology

```text
Cloudflare edge and WAF
        |
remotely managed Cloudflare Tunnel
        |
private Docker edge network
        |
WordPress and WooCommerce
        |
internal-only Docker backend network
        |
MariaDB
```

The Compose file contains no `ports` section. MariaDB is reachable only on the internal backend network. The WordPress container joins a fixed private edge subnet so Apache can trust `CF-Connecting-IP` only from the cloudflared network.

## First deployment

On the production Linux host, deploy an explicitly reviewed immutable commit from the canonical repository rather than a moving branch:

```bash
git fetch --all --tags --prune
APPROVED_RELEASE_SHA='REPLACE_WITH_REVIEWED_COMMIT_SHA'
git checkout --detach "$APPROVED_RELEASE_SHA"
test "$(git rev-parse HEAD)" = "$APPROVED_RELEASE_SHA"
cp deploy/production/.env.production.example deploy/production/.env.production
bash deploy/production/scripts/init-secrets.sh
```

Before runtime validation, edit the local untracked `.env.production` and set `GT_SITE_URL` to the exact protected WordPress HTTPS origin hostname. It must be a bare HTTPS origin with no path or explicit port and must not be either customer-facing storefront hostname. The deployment fails closed when this value is missing or points at the storefront. Do not commit the chosen origin hostname or environment file.

Place the remotely managed Cloudflare Tunnel token in:

```text
deploy/production/secrets/cloudflare_tunnel_token
```

Set file permissions:

```bash
chmod 600 deploy/production/secrets/cloudflare_tunnel_token
```

Set the Supabase Edge Function secret `GT_MARKETPLACE_WEBHOOK_SECRET` to the exact contents of:

```text
deploy/production/secrets/supabase_webhook_secret
```

Do not activate WooCommerce event export until those values match and the integration passes a signed staging event.

Prepare the official WooCommerce archive and deploy:

```bash
bash deploy/production/scripts/prepare-vendor.sh
bash deploy/production/scripts/validate-origin.sh runtime
bash deploy/production/scripts/deploy.sh
```

The deployment script:

1. validates every local secret and vendor checksum;
2. builds the immutable WordPress image with the current Git SHA;
3. starts and validates MariaDB;
4. creates a verified database backup before replacing an existing runtime;
5. replaces only the WordPress runtime volume, preserving the database and uploads volumes;
6. bootstraps or upgrades WordPress deterministically;
7. verifies WooCommerce `10.9.4` and activates the approved theme and core plugin;
8. starts external cron, automated backups, and cloudflared.

## Cloudflare route

Create a remotely managed tunnel and assign an operator-selected **protected WordPress origin hostname** to this service:

```text
http://wordpress:80
```

The customer-facing `garhy.ai` and `www.garhy.ai` hosts remain reserved for the TanStack storefront on Vercel; do not route either host to WordPress. Set the local `GT_SITE_URL` to the protected origin URL used by the tunnel.

The connector and WordPress service share the Compose `edge` network. No host IP address or inbound firewall port is required. Keep `GT_ENABLE_HSTS=0` and `GT_BLOG_PUBLIC=0` until HTTPS, checkout, callbacks, email, and rollback have been verified through the tunnel.

After verification:

```dotenv
GT_ENABLE_HSTS=1
GT_BLOG_PUBLIC=1
```

Run `deploy.sh` again to apply the controlled release.

## Backups

The backup service produces atomic SQL backups and matching SHA-256 files in the named volume:

```text
gt-marketplace-database-backups
```

The default retention is 14 days. This does not replace off-host encrypted backups. Export the backup volume to a separate account or storage boundary and perform scheduled restoration tests.

## Guarded restore

A restore requires an explicit destructive-operation acknowledgement and a verified checksum:

```bash
I_UNDERSTAND_THIS_OVERWRITES_DATABASE=YES \
  bash deploy/production/scripts/restore-database.sh /path/to/gt_marketplace-TIMESTAMP.sql
```

The script stops public origin services, verifies the adjacent `.sha256` file, imports the database, and leaves the site ready for a full `deploy.sh` validation.

## Release and rollback boundary

Keep the previous image tag and pre-deployment database backup until order creation, checkout, webhook delivery, scheduled actions, email, administration, Arabic RTL, and English LTR flows pass. Never delete the previous origin or change Cloudflare DNS before the replacement origin is healthy.

The runtime stack does not make browser-delivered assets impossible to copy. It protects proprietary value by keeping the repository private, shipping immutable reviewed releases, withholding secrets and privileged logic from browsers, restricting the origin to Cloudflare, and preserving auditable checksums and backups.
