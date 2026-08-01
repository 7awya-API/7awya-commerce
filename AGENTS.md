# AGENTS.md

## Mission

Build the official GT Marketplace WordPress and WooCommerce platform for GARHY TECH through controlled, reviewable phases.

## Binding identity rules

- Company name: `GARHY TECH`.
- Product name: `GT Marketplace`.
- Canonical website: `https://garhy.ai`.
- Founder contact: `founder@garhy.ai`.
- Security contact: `security@garhy.ai`.
- Do not invent subdomains, company details, contact channels, or legal claims.
- The approved logo is supplied separately. Never recreate or modify its geometry. Only approved color adaptations are allowed.

## Localization and UX

- Arabic RTL is the default storefront experience.
- English LTR is required.
- Use translation-ready strings and CSS logical properties.
- Do not mirror brand marks or product imagery.
- Use an 8 px spacing system, minimum 44 px touch targets, visible keyboard focus, and no unintended horizontal overflow.
- Every interactive feature must define loading, empty, error, success, disabled, and reduced-motion behavior where applicable.

## Architecture boundaries

### Theme owns

Presentation, `theme.json`, block templates, template parts, patterns, design tokens, responsive styling, accessibility presentation, and WooCommerce visual integration.

### Core plugin owns

Marketplace-specific services, capabilities, vendor-domain abstractions, commissions, promotion and advertising abstractions, integration adapters, future REST endpoints, moderation, analytics, and notifications.

### WooCommerce owns

Products, variations, prices, inventory, coupons, cart, checkout, customers' commerce data, orders, payment gateway contracts, and shipping method contracts.

Do not duplicate WooCommerce domain behavior without a documented architectural decision.

## Mandatory workflow

1. Confirm the active branch and phase.
2. Read the relevant file under `CODEX_TASKS/` completely.
3. Inspect existing code before changing architecture or dependencies.
4. Work on one phase only per branch or stacked change set.
5. Keep changes within phase scope.
6. Run every validation command available in the current environment.
7. Report skipped checks and the exact reason; never claim an unrun check passed.
8. Summarize changed files, commands, security implications, accessibility implications, and remaining risks.
9. Prepare a clean pull-request summary.
10. Stop at the phase boundary before beginning the next phase change set.

## Phone-only implementation mode

The owner currently has phone access only. ChatGPT is the primary code implementer and repository reviewer. Codex will later operate the full computer environment and execute Composer, npm, Docker, wp-env, PHPUnit, PHPStan, PHP_CodeSniffer, Playwright, packaging, and end-to-end validation.

During this temporary mode:

- code-only phases may be prepared as separate stacked branches or draft pull requests;
- every unexecuted environment check must remain explicitly marked `SKIPPED` or `PENDING RUNTIME VALIDATION`;
- no phase may be marked fully accepted solely from static review;
- no draft pull request may be merged into `main` until its required runtime validation is complete;
- later work must not conceal or reinterpret earlier unvalidated assumptions;
- Codex must validate phases in dependency order before production release.

## Commands

```bash
bash .codex/setup.sh
bash .codex/validate.sh
npm run validate
composer validate --strict
composer lint
composer analyse
composer test
npm run lint:js
npm run format:check
npm run typecheck
npm run test:e2e
npm run package
```

## Prohibited actions

- Do not modify unrelated repositories or use wedding-project files.
- Do not recover or import the deleted Vercel/Replit implementation.
- Do not add Vercel configuration or deploy during these phases.
- Do not modify `main` directly unless explicitly instructed.
- Do not force-push, delete branches, rewrite history, or hide failing checks.
- Do not commit credentials, `.env` files, `node_modules`, `vendor`, uploads, caches, databases, or release ZIPs.
- Do not copy Amazon, Noon, or another marketplace's protected interface, assets, wording, trade dress, or code.
- Do not add fake customers, orders, payments, reviews, vendor statistics, or transaction claims.
