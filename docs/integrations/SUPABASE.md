# Supabase Integration Foundation

## Current status

- Canonical Supabase project: `GARHY Platform`
- Canonical project reference: `zuvcvsrmrhgybgwkuvfo`
- Canonical region: `eu-central-1`
- Canonical API URL: `https://zuvcvsrmrhgybgwkuvfo.supabase.co`
- Edge Function: `gt-marketplace-ingest`
- Legacy rollback source: `GToneMARKET` / `mtbnoqqfhpplpgzzgnth` (`eu-west-3`)
- Runtime cutover state: **source configuration now targets GARHY Platform; keep the legacy source available until production environment variables, webhook authentication, and storefront reads are verified against the canonical project**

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
