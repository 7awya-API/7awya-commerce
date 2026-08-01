# Phase 02 — Brand and Localization

## Objective

Integrate the owner-approved GARHY TECH identity, mature the design-token system, and establish production-ready Arabic RTL and English LTR behavior without implementing later marketplace commerce features.

## Business outcome

A trustworthy, accessible, bidirectional visual foundation that every future GT Marketplace screen can use consistently across desktop, tablet, and mobile web.

## Dependencies

- Phase 01 foundation branch.
- Secure Supabase integration foundation remains non-authoritative for commerce.
- Owner-supplied official logo master and approved variants.
- WordPress locale and translation APIs.

## Allowed scope

- approved brand asset registration and integration;
- semantic colors, typography, spacing, radius, shadow, motion, and focus tokens;
- custom-logo support and protected non-mirroring behavior;
- Arabic RTL and English LTR CSS rules;
- localization helpers and translation catalogs;
- bilingual coming-soon and global shell presentation;
- responsive, keyboard, contrast, and reduced-motion foundations;
- documentation, static tests, and requirements traceability.

## Prohibited scope

- redrawing, tracing, simplifying, cropping, mirroring, or regenerating the logo;
- copying Amazon, Noon, or any competitor identity, text, banners, layout, or trade dress;
- implementing catalog, product cards, search, cart, checkout, sellers, payments, shipping, returns, dashboards, or later-phase features;
- hard-coding production country, currency, tax, or policy rules;
- committing secrets or configuring production hosting.

## Required implementation

1. Record the approved asset checksum and handling rules.
2. Add WordPress custom-logo support without substituting a generated mark.
3. Implement semantic GARHY TECH design tokens.
4. Add locale and direction body classes.
5. Use logical CSS properties for bidirectional layout.
6. Protect logos and intrinsic media from RTL mirroring.
7. Keep technical identifiers LTR in Arabic layouts.
8. Create initial POT catalogs for customer-facing strings.
9. Document translation, typography, text expansion, and accessibility rules.
10. Provide a responsive global header and launch-state reference.

## Acceptance criteria

- company name remains `GARHY TECH`;
- product name remains `GT Marketplace`;
- canonical domain remains `https://garhy.ai`;
- official logo is never redrawn or mirrored;
- no placeholder is represented as official;
- Arabic is the primary product language and RTL layout is structurally supported;
- English LTR remains structurally supported;
- mixed-direction identifiers remain readable;
- all customer-facing PHP strings use translation functions;
- no horizontal overflow is introduced by Phase 02 styles;
- focus indicators, 44-pixel touch targets, and reduced-motion behavior exist;
- static repository, domain, secret, PHP, JavaScript, formatting, and type checks pass;
- Docker, wp-env, visual, and browser checks are explicitly marked pending if they cannot run.

## Validation commands

```bash
bash .codex/setup.sh
bash .codex/validate.sh
npm run validate
npm run lint
npm run format:check
npm run typecheck
composer validate-project
composer lint
composer analyse
composer test
```

Environment-dependent validation:

```bash
npm run wp:start
npm run wp:setup
npm run wp:validate
npm run test:e2e
```

## Completion report

Report:

- every changed file;
- every command run;
- PASS, FAIL, or SKIPPED for each validation;
- official asset status;
- Arabic/English evidence;
- accessibility implications;
- security implications;
- remaining risks;
- next phase recommendation.

## Stop condition

Stop after Phase 02. Do not implement Phase 03 navigation or any commerce feature in this phase.
