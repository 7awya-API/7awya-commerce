# GT Marketplace Workstation Origin

This runbook uses the existing hardened production Compose stack on a developer workstation or always-on private machine. It does not require Google Cloud and does not publish WordPress or MariaDB ports on the host.

## Supported workstation

Use one of these environments:

- Native Linux (Ubuntu/Debian recommended).
- Windows 10/11 with WSL2 plus Docker Desktop WSL integration.

The current production validation scripts depend on GNU `stat` and `flock`, so macOS is not part of this workstation path yet.

For Ubuntu/WSL2, install the host-side validation tools:

```bash
sudo apt-get update
sudo apt-get install -y git openssl php-cli curl unzip coreutils util-linux gawk sed grep
```

Docker Engine or Docker Desktop with Compose v2 must also be installed and running. On Windows, enable Docker Desktop integration for the WSL distribution where the repository is checked out.

### WSL2 filesystem rule

On Windows, clone this repository inside the WSL Linux filesystem, for example:

```bash
cd ~
git clone <repository-url> gt-marketplace-wordpress
cd gt-marketplace-wordpress
```

Do **not** run the production-origin stack from `/mnt/c`, `/mnt/d`, or another Windows-mounted drive. The deployment stores Docker secrets with Linux `0600` permissions and the bootstrap fails closed when the repository is on a Windows-mounted path.

## Architecture

```text
Vercel storefront
      |
HTTPS server-side Store API calls
      |
Cloudflare edge
      |
Cloudflare Tunnel
      |
cloudflared container
      |
WordPress + WooCommerce container
      |
internal Docker network
      |
MariaDB
```

The customer storefront stays on `garhy.ai`. Use a dedicated origin hostname such as `wp.garhy.ai` for WordPress. Never route `garhy.ai` or `www.garhy.ai` to this stack.

No inbound router/firewall port is required. The Compose stack publishes no WordPress or MariaDB host ports; Cloudflare Tunnel is the only public ingress path.

## One-time Cloudflare setup

Create a remotely managed Cloudflare Tunnel and map the dedicated WordPress origin hostname to this private Docker service:

```text
http://wordpress:80
```

Store the tunnel token only in the untracked local file:

```text
deploy/production/secrets/cloudflare_tunnel_token
```

Then restrict the file permissions:

```bash
chmod 600 deploy/production/secrets/cloudflare_tunnel_token
```

Do not commit the token, paste it into source code or chat, or expose it to the storefront.

## Bootstrap

Check out the exact reviewed branch/commit and run from the repository root:

```bash
GT_SITE_URL=https://wp.garhy.ai \
  bash deploy/production/scripts/workstation-bootstrap.sh
```

The bootstrap script:

1. refuses unsupported host platforms and WSL Windows-mounted paths;
2. verifies GNU tooling plus Docker Engine and Docker Compose v2 are actually reachable;
3. checks Git, OpenSSL, PHP CLI, curl, unzip, SHA-256 tooling and deployment prerequisites;
4. creates the local untracked environment file if missing;
5. generates WordPress, MariaDB, admin and signing secrets without printing them;
6. validates the dedicated WordPress origin and refuses the public storefront hostnames;
7. records the current Git SHA and build timestamp locally;
8. requires the Cloudflare Tunnel token before deployment;
9. downloads WooCommerce only from the official WordPress.org HTTPS distribution and verifies its pinned version/checksum;
10. runs the existing fail-closed production-origin validation;
11. invokes the existing hardened deployment, backup and rollback workflow.

The initial stack keeps `GT_BLOG_PUBLIC=0` and `GT_ENABLE_HSTS=0` until external validation is complete.

## Verification

After the tunnel is healthy, verify from outside the Docker host/network:

```bash
GT_WORDPRESS_ORIGIN=https://wp.garhy.ai \
  node scripts/verify-storefront-commerce.mjs
```

The release verifier must validate the WooCommerce products, categories and cart contracts through HTTPS. Do not bypass this verifier.

Then configure the Vercel storefront server environment with:

```text
GT_WORDPRESS_ORIGIN=https://wp.garhy.ai
GT_WORDPRESS_API_BASE=https://wp.garhy.ai/wp-json
GT_WOOCOMMERCE_STORE_API_BASE=https://wp.garhy.ai/wp-json/wc/store/v1
GT_PUBLIC_SITE_URL=https://garhy.ai
GT_ALLOWED_ORIGIN_HOSTS=garhy.ai,www.garhy.ai
```

Do not add WordPress application passwords, WooCommerce consumer secrets, database credentials, Cloudflare tokens, PayPal secrets or Supabase service-role keys to browser-exposed environment variables.

## Initial release gate

Before enabling public commerce, verify:

- HTTPS origin health through Cloudflare Tunnel;
- WooCommerce products/categories/cart API contracts;
- checkout and order creation;
- PayPal Sandbox callback/webhook flow;
- Arabic RTL and English LTR behavior;
- database and uploads backups plus restore path;
- no direct host ports for WordPress or MariaDB;
- no secret exposure in Git, logs or browser bundles.

Only after those checks pass should HSTS, indexing, live payment credentials or production cutover be considered.
