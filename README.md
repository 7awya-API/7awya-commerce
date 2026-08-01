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
- WooCommerce remains the commerce engine for products, variations, cart, checkout, orders, coupons, and inventory.

## Start with Codex

1. Switch to `codex/phase-01-foundation`.
2. Read `AGENTS.md`, `CODEX_START_HERE.md`, and `CODEX_TASKS/01_FOUNDATION.md` completely.
3. Run `bash .codex/setup.sh`.
4. Run `bash .codex/validate.sh`.
5. Complete Phase 01 only and stop.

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
