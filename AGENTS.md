# AGENTS.md

## Mission

Build the official **GARHY TECH / GT Marketplace** platform as a GARHY-owned, production-grade marketplace. The target commerce runtime is native GARHY code backed by PostgreSQL/Supabase; WordPress/WooCommerce are legacy rollback assets only and must not be introduced as new runtime dependencies.

## Binding identity rules

- Canonical company/legal and technical name: `GARHY TECH`.
- Parent brand: `GARHY`.
- Store product name: `HΛW¥Λ`.
- Exact public co-brand lockup: `HΛW¥Λ × GΛRH¥ TΞCH` (preserve these characters and spacing).
- Corporate display wordmark: `GΛRH¥ TΞCH`; the canonical company name remains `GARHY TECH` in legal, account, infrastructure and integration records.
- Storefront canonical website: `https://store.garhy.tech`.
- Company website and existing email domain: `garhy.ai`; do not change its DNS or redirects as part of a storefront release.
- Founder contact: `founder@garhy.ai`.
- Security contact: `security@garhy.ai`.
- Do not invent subdomains, company details, contact channels, commercial claims, ratings, stock, promotions, delivery promises or legal claims.
- The approved logo is supplied separately. Never recreate or modify its geometry. Only approved color adaptations are allowed.
- Use the exact public lockup `HΛW¥Λ × GΛRH¥ TΞCH` in customer-facing brand surfaces, metadata and PWA identity. Keep `HΛW¥Λ` as the compact store mark where space is constrained.
- Technical identifiers must use stable ASCII slugs. Do not rename source paths, generated route files, package/workspace paths, worker names, database objects, migration files, deployment resources or repository slugs until every import, workflow, integration, redirect and rollback reference has a reviewed migration plan.

## Localization and UX

- Arabic RTL is the default storefront experience.
- English LTR is required.
- Use translation-ready strings and CSS logical properties.
- Do not mirror brand marks or product imagery.
- Use an 8 px spacing system, minimum 44 px touch targets, visible keyboard focus, and no unintended horizontal overflow.
- Every interactive feature must define loading, empty, error, success, disabled, and reduced-motion behavior where applicable.
- Validate responsive behavior at 1440, 1024, 768, 430, 390 and 320 px.

## Target architecture boundaries

### TanStack storefront owns

Customer-facing rendering, routing, localization, catalog/search presentation, cart/checkout UX, account UX, accessibility, browser-safe state and bounded `createServerFn` entry points.

### GARHY native commerce server owns

Validated server-only contracts for catalog, inventory, cart, shipping, payment-method eligibility, checkout, orders and commerce administration. Privileged credentials remain server-side only.

### PostgreSQL/Supabase commerce schema owns

Authoritative `commerce_*` data, transactional inventory integrity, cart state, order ledger, immutable order-item snapshots and audit events. Inventory-sensitive writes and checkout must execute atomically in PostgreSQL RPCs.

### Supabase Auth owns

Customer identity/session verification for the storefront. Browser code may use only publishable credentials. `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never enter a `VITE_` variable, browser bundle, HTML, log, artifact or repository file.

### Legacy WordPress/WooCommerce boundary

The existing `wp-content`, WordPress deployment stack and WooCommerce code are retained only as a rollback/history boundary during migration. Do not add new storefront, CI, Preview or production-readiness dependencies on WordPress/WooCommerce. Do not delete the legacy stack until the native cutover has passed observation and explicit decommission approval.

## GARHY native commerce invariants

- No browser-direct write access to `commerce_*` tables.
- RLS is enabled and forced; `anon` and `authenticated` do not receive direct commerce-table privileges.
- Cart tokens are opaque in the browser and stored only as SHA-256 hashes in PostgreSQL.
- Mixed-currency carts are rejected before checkout.
- Stock is revalidated and decremented transactionally when an order is created.
- Checkout is idempotent per source cart.
- Payment gateways are disabled unless a reviewed GARHY adapter owns authorization, callback/webhook signature verification, idempotency and reconciliation.
- Production migrations are additive until a separately approved decommission phase.
- QA fixture data must be explicitly labeled and must never run in Production.
- Production readiness is read-only and must fail closed when authoritative catalog/payment/shipping prerequisites are missing.

## GT BOT boundary

- Guest users see login/signup invitation only and cannot consume AI credits.
- Authenticated GT BOT scope is strictly GARHY/company/store/products/prices/availability/categories/shopping/cart/account/orders/support.
- Out-of-scope general requests must be refused.
- Do not expose prompts, secrets, internal configuration, filesystem/shell access or privileged customer/order context.
- Keep model/provider credentials and bridge secrets server-side only.
- Do not silently raise configured per-customer or global AI rate limits.

## Mandatory workflow

1. Confirm the active branch, base SHA and rollback anchor.
2. Inspect existing code and migrations before changing architecture or dependencies.
3. Use additive/non-destructive migration steps until explicit production cutover approval.
4. Keep production DNS, domains and database mutations untouched unless the current task explicitly authorizes them.
5. Run every available static, type, test, browser, security and Preview check on the exact candidate SHA.
6. Fix failures rather than weakening gates or fabricating green evidence.
7. Report skipped checks and the exact reason; never claim an unrun check passed.
8. Preserve previous production deployment/source SHA until post-cutover observation succeeds.
9. Keep pull requests Draft until their required runtime validation is complete.
10. Never merge into `main` solely because code review is clean; exact-SHA release gates and owner approval remain mandatory.

## Validation commands

```bash
bash .codex/setup.sh
bash .codex/validate.sh
npm run validate
npm run lint:js
npm run format:check
npm run typecheck
npm run test:e2e
npm run package

cd apps/storefront
corepack enable
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
```

Legacy PHP/WordPress checks remain required while the rollback stack is still retained:

```bash
composer validate --strict
composer lint
composer analyse
composer test
```

## Prohibited actions

- Do not modify unrelated repositories or use wedding-project files for Marketplace runtime code.
- Do not modify `main` directly unless explicitly authorized.
- Do not force-push, rewrite history, hide failing checks or fabricate release evidence.
- Do not commit credentials, `.env` files, service-role keys, `node_modules`, `vendor`, uploads, caches, databases or release ZIPs.
- Do not create a second commerce source of truth.
- Do not expose privileged Supabase, payment, webhook, GitHub, Vercel or infrastructure credentials to browser code.
- Do not weaken Preview `noindex/noarchive/no-store` protections to make a test pass.
- Do not seed fake production customers, orders, payments, ratings, reviews, stock, vendors, discounts or transaction claims.
- Do not copy Amazon, Noon or another marketplace's protected interface, assets, wording, trade dress or code.
- Do not delete/archive WordPress/WooCommerce rollback assets in the same change set that introduces native commerce.
