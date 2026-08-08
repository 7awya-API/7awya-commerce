# WordPress Production Hardening

## Required architecture

The production runtime must support WordPress, PHP, WooCommerce, cron, persistent uploads, and MySQL or MariaDB. Supabase remains an integration and audit datastore; it does not replace the WooCommerce transactional database. Vercel may host a future headless frontend, but it is not the production runtime for this traditional WordPress repository.

## Origin and operating system

- Use a maintained Linux distribution, supported PHP release, and supported database release.
- Run the web server and PHP workers as non-login service accounts.
- Permit SSH only through a restricted administrative path with key authentication and MFA at the identity layer.
- Disable password SSH login and direct root login.
- Apply unattended security updates where operationally safe and schedule controlled application updates.
- Expose only ports 80 and 443 to Cloudflare. Keep database, Redis, SSH, monitoring, and control-plane services private.
- Store uploads and backups outside the application release directory.

## WordPress configuration

Set production configuration through environment variables or a secret manager. Never commit `wp-config.php`, salts, database passwords, Supabase secret keys, payment secrets, webhook secrets, or Cloudflare tokens.

Required production settings:

```php
define( 'WP_ENVIRONMENT_TYPE', 'production' );
define( 'WP_DEBUG', false );
define( 'WP_DEBUG_DISPLAY', false );
define( 'DISALLOW_FILE_EDIT', true );
define( 'FORCE_SSL_ADMIN', true );
define( 'GT_MARKETPLACE_ENABLE_XMLRPC', false );
```

Enable HSTS from the application only after Cloudflare, the origin certificate, and every required subdomain have been verified:

```php
define( 'GT_MARKETPLACE_ENABLE_HSTS', true );
```

Use unique WordPress salts per environment and rotate them after any suspected credential exposure. Keep production, staging, and local credentials completely separate.

## File permissions and release layout

- Application files: owned by the deployment user and read-only to the web process.
- Directories: normally `0750` or the least permissions supported by the host.
- Files: normally `0640` or the least permissions supported by the host.
- Writable paths: only uploads, cache, temporary files, and explicitly required runtime storage.
- Never make the whole WordPress tree writable by PHP.
- Do not deploy `.git`, CI configuration, local environment files, tests, source maps, database dumps, editor files, or developer credentials to the public document root.
- Deploy the ZIP packages produced by `scripts/package-release.sh` and verify `dist/SHA256SUMS` before installation.

## Administrator security

- Require MFA for WordPress administrators, hosting, Cloudflare, GitHub, Supabase, payment providers, and email administration.
- Use individual administrator accounts; never share a generic admin password.
- Remove inactive accounts immediately and review privileged roles at least monthly.
- Use a password manager and phishing-resistant passkeys or security keys where supported.
- Restrict administrator login by Cloudflare Access or an equivalent identity-aware proxy where operationally practical.

## WooCommerce and payments

- WooCommerce is the source of truth for products, stock, carts, checkout, orders, refunds, taxes, coupons, and payment state.
- Never accept totals, prices, roles, order ownership, coupon eligibility, payment status, or inventory state from browser input without server-side recalculation.
- Validate every payment and webhook signature using constant-time comparison where applicable.
- Store idempotency keys for payment and webhook operations.
- Never log card data, secrets, authorization headers, session cookies, or full personal-data payloads.
- Use official maintained payment extensions and remove unused gateways.

## Backups and recovery

- Maintain encrypted automatic database and uploads backups in a separate account or storage boundary.
- Keep multiple retention tiers and test restoration, not only backup creation.
- Document recovery-point and recovery-time objectives.
- Back up the WooCommerce database and uploads consistently so order attachments and media references remain aligned.
- Supabase database backups do not include WordPress files or Supabase Storage objects; protect each data plane separately.

## Monitoring and response

- Centralize web-server, PHP, WordPress, authentication, Cloudflare, payment, and Supabase logs with sensitive-value redaction.
- Alert on repeated authentication failures, new administrator accounts, plugin or theme changes, unexpected file writes, webhook signature failures, payment anomalies, and spikes in 4xx/5xx responses.
- Use file-integrity monitoring against the checksummed release artifact.
- Keep `security@garhy.ai` as the private vulnerability-reporting address.
- Maintain a tested incident procedure covering credential rotation, session invalidation, origin isolation, database review, customer impact assessment, and evidence preservation.

## Code confidentiality and integrity

No browser-delivered HTML, CSS, JavaScript, image, or font can be made impossible to copy. Protect proprietary value by keeping the repository private, placing sensitive business logic and secrets exclusively on trusted servers, shipping no source maps, restricting production access, using checksummed releases, enforcing code review, and retaining legal ownership notices. Do not rely on obfuscation as a security boundary.
