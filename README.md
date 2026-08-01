# GT Marketplace WordPress

Private, production-oriented WordPress and WooCommerce foundation for **GT Marketplace**, a GARHY TECH product.

- Official company: **GARHY TECH**
- Official domain: **https://garhy.ai**
- Default storefront language and direction: **Arabic / RTL**
- Secondary language and direction: **English / LTR**
- Status: **Foundation bootstrap; not production-ready**
- Hosting: **Not configured**

## Architecture

- `wp-content/themes/gt-marketplace-theme`: presentation, templates, patterns, design tokens, and WooCommerce visual integration.
- `wp-content/plugins/gt-marketplace-core`: marketplace domain services, integrations, capabilities, and future APIs.
- WooCommerce remains the authoritative commerce engine for products, variations, prices, inventory, cart, checkout, orders, coupons, refunds, and payment state.
- Supabase is a backend-only secondary integration layer for signed event ingestion, idempotency, synchronization checkpoints, external-reference mappings, and operational audit data.

The browser must never reconcile competing commerce records from WooCommerce and Supabase. See `docs/architecture/DATA_OWNERSHIP.md` and `docs/integrations/SUPABASE.md`.

## Supabase foundation

The existing `GT-Marketplace` Supabase project has been restored and professionally aligned with this repository:

- pre-WordPress commerce tables were preserved under `legacy_marketplace` and removed from the default public API surface;
- a restricted `integration` schema was created;
- a service-role-only RPC was created;
- an HMAC-authenticated Edge Function named `gt-marketplace-ingest` was deployed;
- matching migrations and function source are stored under `supabase/`.

Runtime delivery remains disabled until the same dedicated webhook secret is configured in Supabase and the future WordPress hosting environment. No secret or service-role key is committed.

## Start with Codex

1. Switch to `codex/phase-01-foundation` and validate that foundation first.
2. Read `AGENTS.md`, `CODEX_START_HERE.md`, and `CODEX_TASKS/01_FOUNDATION.md` completely.
3. Run `bash .codex/setup.sh`.
4. Run `bash .codex/validate.sh`.
5. Validate stacked implementation branches in dependency order.
6. Do not merge a draft pull request until its required runtime checks pass.

## Local commands

```bash
npm install
composer install
npm run validate
npm run wp:start
npm run wp:setup
npm run test:e2e
```

Docker is required for `wp-env`. The repository does not contain production secrets, WordPress core, uploaded media, vendor dependencies, or generated release archives.

## Brand asset rule

The approved GARHY TECH logo is intentionally absent from this bootstrap. It must be supplied separately and must not be redrawn, distorted, simplified, or reinterpreted. Only approved color adaptations are permitted.

## License

Private commercial repository. Distribution licensing will be reviewed before release.
