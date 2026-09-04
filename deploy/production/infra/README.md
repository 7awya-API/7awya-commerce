# GT Marketplace Production Infrastructure as Code

This directory provisions the **protected WordPress/WooCommerce production origin** required by the GARHY TECH storefront release gates.

It intentionally does **not** move `garhy.ai` or `www.garhy.ai`. Those customer-facing hosts remain on the TanStack/Vercel storefront. The origin created here receives traffic only through a remotely-managed Cloudflare Tunnel.

## Managed resources

Terraform manages:

- one DigitalOcean Droplet for the production WordPress/WooCommerce origin;
- one DigitalOcean Cloud Firewall that allows SSH only from explicit operator CIDRs;
- one remotely-managed Cloudflare Tunnel;
- one Cloudflare tunnel ingress rule from the protected hostname to `http://wordpress:80`;
- one proxied CNAME to `<tunnel-id>.cfargotunnel.com`;
- Vercel Production variable `GT_WORDPRESS_ORIGIN=https://<protected-hostname>`.

The Terraform configuration does **not** retrieve or store the Cloudflare Tunnel token. `bootstrap-origin.sh` retrieves that token only at deployment time from the Cloudflare API, sends it directly to the host over SSH, and does not print it.

## Current toolchain

- Terraform CLI: `1.16.x`
- DigitalOcean provider: `2.100.0`
- Cloudflare provider: `5.24.0`
- Vercel provider: `5.14.0`

Provider credentials are read from environment variables; they are never committed:

```bash
export DIGITALOCEAN_TOKEN='...'
export CLOUDFLARE_API_TOKEN='...'
export VERCEL_API_TOKEN='...'
```

The Cloudflare token needs permissions for Tunnel management and DNS writes. The Vercel token needs permission to manage the GT Marketplace project environment variables.

## Configure

```bash
cd deploy/production/infra
cp terraform.tfvars.example terraform.tfvars
```

Edit only the local ignored `terraform.tfvars`.

Required values:

- Cloudflare account ID;
- Cloudflare zone ID;
- a protected origin hostname that is **not** `garhy.ai` or `www.garhy.ai`;
- operator SSH public key;
- restricted operator/VPN CIDRs allowed to use SSH.

Universal SSH CIDRs (`0.0.0.0/0` and `::/0`) fail validation.

The default Droplet is `s-2vcpu-4gb` in `fra1`, with backups, monitoring, IPv6, Docker, UFW, fail2ban, password SSH disabled, and root SSH disabled after the `gtdeploy` account receives the injected key.

## Validate

```bash
terraform fmt -check -recursive
terraform init
terraform validate
terraform plan -out=production.tfplan
terraform show production.tfplan
```

Do not apply an unreviewed plan.

## Apply infrastructure

After the plan is approved:

```bash
terraform apply production.tfplan
```

The Droplet and Cloudflare Tunnel have `prevent_destroy = true`. Removing either requires an explicit reviewed code change.

## Deploy the exact reviewed release to the origin

Run from a clean checkout at the exact approved commit:

```bash
export CLOUDFLARE_API_TOKEN='...'
export APPROVED_RELEASE_SHA="$(git rev-parse HEAD)"

bash deploy/production/infra/bootstrap-origin.sh
```

The bootstrap:

1. requires an exact clean Git SHA;
2. waits for hardened cloud-init completion;
3. synchronizes the reviewed repository to `/srv/gt-marketplace/current` without copying Git metadata, local state, env files, or secrets;
4. initializes server-side WordPress/MariaDB secrets without overwriting existing secrets;
5. retrieves the Cloudflare Tunnel token from the official API and pipes it directly to the host;
6. prepares the pinned WooCommerce vendor archive;
7. runs repository runtime validation;
8. deploys the existing immutable `deploy/production` Docker Compose stack;
9. polls the WooCommerce Store API through the protected HTTPS hostname.

The bootstrap keeps:

```dotenv
GT_BLOG_PUBLIC=0
GT_ENABLE_HSTS=0
```

until checkout, payment callbacks, email, cron, backup/restore, Arabic RTL, English LTR, and rollback verification are complete.

## After origin readiness

Run the repository's existing **Production commerce origin readiness** workflow. It must pass using the same release SHA before any production-target cutover.

Production cutover remains separately approval-gated. Terraform does not merge `main`, change the customer-facing domain, disable Preview protections, or bypass the release gates.

## State security

Never commit Terraform state or `.tfvars`.

The configuration deliberately avoids reading the Cloudflare Tunnel token through a Terraform data source, so the tunnel token is not written into Terraform state.

For long-term operations, store Terraform state in an encrypted remote backend with locking and tightly scoped access before expanding this stack to additional production resources.
