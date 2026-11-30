# Supabase Integration Foundation

## Current status

- Canonical Supabase project: `GARHY Platform`
- Canonical project reference: `zuvcvsrmrhgybgwkuvfo`
- Canonical region: `eu-central-1`
- Canonical API URL: `https://zuvcvsrmrhgybgwkuvfo.supabase.co`
- Edge Function: `gt-marketplace-ingest`
- Legacy rollback source: `GToneMARKET` / `mtbnoqqfhpplpgzzgnth` (`eu-west-3`)
- Runtime cutover state: **BLOCKED — the Storefront source fallback and the observed production Worker reference do not match the documented canonical project; keep the legacy source available until the canonical project is reachable and production environment variables, webhook authentication, and Storefront reads are verified**

No secret, service-role key, database password, or access token is committed to this repository.

## Authority model

WooCommerce is the sole authoritative system for:

- products and variations;
- prices and stock;
- carts and checkout;
- coupons;
- customers' commerce records;
- orders, refunds, and payment status;
- shipping methods and fulfillment state.

Supabase is a backend-only secondary service for:

- signed event ingestion;
- idempotency tracking;
- cross-system entity references;
- synchronization checkpoints;
- integration audit records;
- future analytics, notification, or realtime projections that do not replace WooCommerce records.

The storefront must never read commerce truth from both systems and attempt to reconcile it in the browser.

## Legacy schema handling

The pre-WordPress public commerce tables were moved intact to the `legacy_marketplace` schema. The move preserved the existing 50 brand records and 34 category records, while removing those tables from the default public API surface.

The legacy schema is retained for controlled reference or later migration only. `anon` and `authenticated` roles have no schema, table, sequence, or function privileges there.

No legacy table has been deleted.

## Integration schema

The backend-only `integration` schema contains:

- `projects` — project registry and authority declaration;
- `entity_links` — non-authoritative WordPress/WooCommerce ID mappings;
- `webhook_events` — signed and idempotent event inbox;
- `sync_checkpoints` — operational cursors and last-success state;
- `audit_log` — integration audit trail without credentials or payment secrets.

Browser roles have no access. The `service_role` database role is used only inside the Supabase Edge Function runtime.

## Webhook security protocol

WordPress sends requests only to:

```text
https://zuvcvsrmrhgybgwkuvfo.supabase.co/functions/v1/gt-marketplace-ingest
```

Required headers:

```text
Content-Type: application/json
X-GT-Timestamp: <Unix timestamp>
X-GT-Idempotency-Key: <unique stable event key>
X-GT-Signature: sha256=<hex HMAC-SHA256>
```

The signature input is:

```text
<timestamp>.<raw JSON request body>
```

Security controls include:

- a minimum 32-character shared secret;
- HMAC-SHA256 verification;
- five-minute timestamp skew limit;
- maximum 256 KiB request body;
- strict JSON-object validation;
- strict event-type and idempotency-key validation;
- no browser CORS support;
- no redirects from the WordPress client;
- TLS verification;
- server-side Supabase service-role use only;
- restricted RPC execution grants;
- idempotent database insertion;
- no secret or payload logging.

`verify_jwt` is disabled for this function because the function performs its own HMAC authentication. Requests without the correct HMAC secret are rejected before database access.

## WordPress configuration

Set the values through the hosting environment and map them in `wp-config.php` without hardcoding credentials in source control:

```php
define(
    'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL',
    getenv( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL' ) ?: ''
);

define(
    'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET',
    getenv( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET' ) ?: ''
);
```

The same shared secret must be configured as the canonical Supabase Edge Function secret named:

```text
GT_MARKETPLACE_WEBHOOK_SECRET
```

Do not reuse the Supabase service-role key as the webhook secret.

## Migration verification

Before retiring `GToneMARKET`, verify all of the following against production:

1. Vercel storefront `SUPABASE_URL` and its public/server credentials point to `zuvcvsrmrhgybgwkuvfo`.
2. WordPress webhook URL resolves to the canonical `gt-marketplace-ingest` function.
3. A signed non-destructive webhook test is accepted by the canonical function and rejected when signature/timestamp are invalid.
4. Storefront catalog/account server reads work against GARHY Platform.
5. Relevant schema/data/function parity remains verified after cutover.
6. No active runtime request depends on `mtbnoqqfhpplpgzzgnth`.
7. The legacy project remains available as rollback until an observation window completes.

## Dispatch contract

The core plugin registers an explicit internal action only. It does not automatically export WooCommerce data during foundation work.

```php
do_action(
    'gt_marketplace_supabase_dispatch_event',
    array(
        'event_type'  => 'order.updated',
        'entity_type' => 'order',
        'entity_id'   => '123',
        'occurred_at' => gmdate( DATE_ATOM ),
        'payload'     => array(
            'status' => 'processing',
        ),
    ),
    'order.updated:123:revision-7'
);
```

Event allowlists and data-minimization rules must remain defined before attaching additional WooCommerce hooks. Payment credentials, raw payment payloads, authentication secrets, and unnecessary personal data must never be exported.

## Canonical configuration reconciliation — 2026-11-30

The canonical project declared by this document is `zuvcvsrmrhgybgwkuvfo`. The current Storefront browser fallback in `apps/storefront/src/integrations/supabase/public-config.ts` declares a different project reference, `uogjtebmwlholssfejnm`. The production `garhy-market-store` Worker was also observed with the latter project URL during the 2026-11-30 infrastructure review. This establishes a source/runtime configuration discrepancy; it does not establish which project currently contains the complete, authoritative production dataset.

GARHY Platform Identity/API configuration and JWT issuer contracts still name `zuvcvsrmrhgybgwkuvfo`. A DNS probe for that project returned NXDOMAIN during the same review. Treat that as an unresolved availability/ownership finding and re-probe it before any cutover; do not treat the repository's historical `ACTIVE_HEALTHY` field as proof of current reachability.

### Release controls

- `node scripts/check-supabase-canonical.mjs --json` reports the canonical/documented reference versus the Storefront source reference without printing any credential values.
- `node scripts/check-supabase-canonical.mjs --strict` exits non-zero on invalid or mismatched source configuration.
- The storefront integration workflow reports alignment and applies the strict check on pull requests and pushes to `main`; mismatched project references block the integration job.
- This source check does not replace a read-only verification of Vercel/Cloudflare runtime variables, Supabase Auth discovery/JWKS, schema/RLS/function parity, or representative Storefront reads.
- Do not change project references, publishable/service-role credentials, auth issuer validation, or production Worker bindings until the canonical project is reachable and its identity, data, functions, and rollback path are independently verified.

Current disposition: **BLOCKED — canonical project cutover is not verified.**
