# Cloudflare Production Security Baseline

This document is the required cutover baseline for `garhy.ai`. Apply it only after a WordPress-capable production origin is healthy and has a valid TLS certificate. Do not point the domain to the stale Vercel prototype.

## Cutover order

1. Provision the WordPress/WooCommerce origin with MySQL or MariaDB, immutable application releases, backups, and HTTPS.
2. Test the origin through a temporary restricted hostname before changing public DNS.
3. Lower the existing DNS TTL before the planned cutover.
4. Add the apex and `www` records in Cloudflare as proxied records only after the origin health checks pass.
5. Verify homepage, catalogue, cart, checkout, account, webhooks, cron, email, and admin access.

The canonical host redirect is managed separately from DNS and WAF rules by
`scripts/cloudflare-canonical-redirect.mjs`. It owns one idempotent dynamic
redirect rule: `www.garhy.ai` returns HTTP 308 to the same path and query on
`https://garhy.ai`. The script never mutates DNS or mail records.
6. Keep the previous origin available for rollback until logs, orders, and payments are verified.
7. Remove the obsolete Vercel association only after the WordPress origin is serving production successfully.

## TLS and origin protection

- SSL/TLS encryption mode: **Full (strict)**.
- Origin certificate: publicly trusted certificate or Cloudflare Origin CA certificate matching the requested hostname.
- Minimum TLS version: TLS 1.2.
- Always Use HTTPS: enabled after origin redirect testing.
- Automatic HTTPS Rewrites: enabled only after mixed-content validation.
- Authenticated Origin Pulls: use a zone-level or per-hostname certificate where the hosting platform permits it.
- Restrict ports 80 and 443 at the origin firewall to Cloudflare IP ranges and approved operational access paths.
- Do not expose database, SSH, Redis, object-cache, control-panel, or backup ports publicly.
- Enable HSTS only after every required hostname is permanently HTTPS-capable. Start without preload; add `includeSubDomains` only after all subdomains are verified.

## WAF

Enable the Cloudflare Managed Ruleset and the OWASP managed ruleset available on the account plan. Start newly enabled WordPress-specific rules in log mode where possible, review false positives, then move validated rules to block.

Recommended custom rules:

1. Block `/xmlrpc.php` unless a documented integration requires it.
2. Managed Challenge repeated POST requests to `/wp-login.php`.
3. Block requests for hidden files, environment files, SQL dumps, source-control metadata, backup archives, and PHP files under `/wp-content/uploads/`.
4. Challenge suspicious automated traffic to account, registration, password-reset, review, and checkout routes.
5. Allow verified WooCommerce webhooks and payment-provider callbacks through narrowly scoped skip rules based on exact path, signature validation, and provider controls—not broad IP allow rules.

## Rate limiting starting points

Tune these limits with production traffic before using long block periods.

| Surface                         |                     Counting rule | Initial mitigation                              |
| ------------------------------- | --------------------------------: | ----------------------------------------------- |
| Login POST                      |      4 requests per minute per IP | Managed Challenge                               |
| Login escalation                | 10 requests per 10 minutes per IP | Temporary block                                 |
| Password reset and registration |  5 requests per 10 minutes per IP | Managed Challenge                               |
| REST API                        |    120 requests per minute per IP | Managed Challenge; exclude signed service calls |
| Admin AJAX                      |     90 requests per minute per IP | Managed Challenge; monitor WooCommerce actions  |
| Checkout POST                   |     20 requests per minute per IP | Managed Challenge; never cache                  |

Rate limiting is a protection layer, not an authorization mechanism. Payment, webhook, and administrative operations must still validate nonces, authentication, signatures, ownership, and server-side permissions.

## Cache rules

Bypass edge caching for:

- `/wp-admin/*`
- `/wp-login.php`
- `/cart*`
- `/checkout*`
- `/my-account*`
- requests containing `wc-ajax`
- requests with WordPress authentication cookies
- requests with WooCommerce cart or session cookies
- REST, webhook, and payment callback routes unless a route is explicitly proven safe to cache

Cache immutable theme, plugin, font, image, and media assets with long browser and edge TTLs when filenames or query versions change with releases. Never cache personalized HTML, cart state, account pages, nonces, API responses containing private data, or error responses from payment flows.

## Bot and form protection

- Enable the bot protection available on the Cloudflare plan.
- Add Turnstile to login, registration, password reset, contact, review, and high-risk checkout actions.
- Use server-side Turnstile verification and reject reused or expired tokens.
- Monitor Security Events before tightening rules that affect legitimate customers or search engines.

## DNS and email protection

- Enable DNSSEC after confirming authoritative nameserver stability.
- Define restrictive CAA records for the certificate authorities actually used.
- Maintain SPF, DKIM, and DMARC for `garhy.ai`; start DMARC reporting before moving to quarantine or reject.
- Keep Cloudflare API tokens scoped to the minimum zone and permissions required. Never store global API keys in source control.

## Verification and rollback

Before declaring cutover complete:

- confirm the Cloudflare edge certificate and origin certificate both validate;
- confirm direct origin requests are rejected or restricted;
- confirm all sensitive routes bypass cache;
- test Arabic RTL and English LTR storefront flows;
- place a test order using the production payment sandbox or approved low-risk method;
- validate WooCommerce webhooks reach the intended backend and signatures are checked;
- review Cloudflare Security Events, origin access logs, PHP logs, WordPress logs, and Supabase logs;
- retain a documented DNS and origin rollback procedure.
