# GT Marketplace Zero-Cost Mode

Status: **ACTIVE** until the owner explicitly approves paid production infrastructure.

## Objective

Keep GT Marketplace development, QA and preview operation at **$0 infrastructure spend** while preserving the production IaC for later use.

## Active path

- GitHub Actions runs repository, security, WordPress runtime and browser QA.
- `GARHY TECH full-platform Preview` starts an isolated WordPress/WooCommerce runtime with `wp-env`.
- The isolated runtime is exposed only for the CI run through an ephemeral Cloudflare Quick Tunnel.
- Vercel Preview receives the temporary commerce endpoint for that exact run.
- Preview protections remain `noindex` / `no-store`.
- Existing customer-facing production remains untouched.

## Explicitly disabled while this mode is active

- no DigitalOcean Droplet creation;
- no Terraform apply from GitHub Actions;
- no paid production origin provisioning;
- no production DNS cutover;
- no Vercel production promotion solely to remove Preview headers;
- no production database migration;
- no paid service purchase.

The workflow `.github/workflows/zero-cost-policy.yml` fails if a GitHub Actions workflow introduces a command that applies Terraform or creates a DigitalOcean Droplet.

## Production IaC

`deploy/production/infra` remains reviewable source code only. Validation may run, but provisioning requires a separate explicit owner decision and credentials that are not stored in Git.

## Exit criteria

Leave zero-cost mode only after the owner explicitly approves a paid production host or an equivalent no-cost persistent origin becomes available and passes the same release/security gates.
