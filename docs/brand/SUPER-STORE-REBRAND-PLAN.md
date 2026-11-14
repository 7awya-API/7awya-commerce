# SUPER Store Rebrand Plan

**Status:** Approved scope; initial implementation committed on the working branch; verification pending  
**Product name:** SUPER Store  
**Repository:** gar7y-tech/gt-marketplace-wordpress  
**Production domain:** https://store.garhy.tech (unchanged)  
**Base branch:** main  
**Base commit:** 65d38afedebf093e3a9c27c77ba27cff004ff06a  
**Working branch:** chore/super-store-rebrand

## 1. Approved identity decision

SUPER Store is the sole customer-facing store/product name across the storefront experience. Preserve the existing approved visual identity, logo geometry, colors, typography, layout language, and brand assets unless a separate design approval is given.

GARHY TECH remains the parent/company identity where corporate attribution, legal ownership, support identity, or infrastructure ownership is required. It is not to be presented as the store's product name.

## 2. Change scope

### Customer-facing surfaces
- Global header, navigation, logo accessible name, footer, homepage hero and promotional content.
- Arabic, English, German, French, Italian, Chinese, and all other supported locale dictionaries and locale overrides.
- Route titles and descriptions for catalog, category, product, search, cart, wishlist, authentication, password recovery, checkout, contact, account, admin, and assistant surfaces.
- Open Graph, Twitter/social metadata, canonical page metadata, and browser document title.
- PWA manifest name, short name, description, and install-facing metadata.
- Customer-visible shipping, payment, checkout, order, support, notification, and email copy.
- Customer-facing assistant prompts and responses where the old store name is explicitly named.
- Public storefront documentation and support copy where it describes the product to customers.

### Internal / protected identifiers — preserve by default
- GitHub repository and branch names, package names, import paths, environment variable names, database schemas/tables/columns, SQL migration history, API routes/contracts, Cloudflare/Vercel project identifiers, DNS records, domains, analytics event keys, storage keys, and existing integration IDs.
- Existing test selectors, data-* attributes, CSS hooks, test fixtures, and compatibility contracts unless a dedicated coordinated migration proves a change is required.
- Historical architecture decisions, migration filenames, audit trails, release records, and immutable provenance evidence. Correct current identity guidance without rewriting historical records.

### Mixed-purpose references — review individually
- AGENTS.md, READMEs, architecture locks, brand rules, deployment guides, and CI scripts may contain both customer-facing identity and technical constraints. Update only statements that define the current product identity; preserve ownership, security, rollback, and historical context.
- Legacy WordPress/WooCommerce assets remain a rollback boundary. Do not assume they are active storefront runtime, and do not delete or mass-rename them as part of this rebrand.

## 3. Initial confirmed inventory

The first repository search identified old product-name references in at least:
- apps/storefront/src/lib/locales/en.ts
- apps/storefront/src/lib/locales/ar.ts
- apps/storefront/src/lib/locales/market-overrides.ts
- apps/storefront/src/lib/commerce/market-ui.ts
- apps/storefront/src/lib/commerce/market-experience.ts
- apps/storefront/src/routes/__root.tsx
- apps/storefront/src/routes/cart.tsx
- apps/storefront/src/routes/search.tsx
- apps/storefront/src/routes/contact.tsx
- apps/storefront/src/routes/catalog.index.tsx
- apps/storefront/src/routes/catalog.$category.tsx
- apps/storefront/src/routes/catalog.$category.$subcategory.tsx
- apps/storefront/src/routes/product.$slug.tsx
- apps/storefront/src/components/common/logo.tsx
- apps/storefront/src/components/home/hero.tsx
- apps/storefront/public/manifest.webmanifest
- Authenticated account/admin routes, assistant UI, header/footer, and mobile homepage components.
- AGENTS.md and selected public documentation.

This is an initial search inventory, not a claim that every occurrence has been enumerated. Exact product-name references in the active storefront were updated on the working branch, including locale dictionaries, checkout copy, route metadata, account/admin views, header/footer, the visible wordmark, and PWA install metadata. Internal identifiers, historical records, company-owned email identities, and legacy WordPress rollback assets were preserved. The implementation audit must still inspect any remaining case variants, customer communication templates, public assets, and references generated from configuration.

## 4. Execution phases

1. **Baseline and exhaustive inventory**
   - Confirm branch/base SHA and record the rollback anchor.
   - Search the entire repository for old brand spellings and product-name variants.
   - Classify each match as customer-facing, internal identifier, historical evidence, or mixed-purpose.
   - Record files requiring coordinated test or documentation updates.

2. **Identity source and localization**
   - Establish one consistent product-name source for runtime brand display where architecture permits.
   - Update all locale dictionaries and locale overrides without changing translation keys or locale behavior.
   - Keep Arabic RTL and English LTR behavior unchanged.

3. **Storefront and route surfaces**
   - Update visible brand text, accessible labels, route titles/descriptions, SEO/social metadata, and customer-facing commerce copy.
   - Preserve existing visual identity and approved logo assets.
   - Ensure the checkout and order journey use SUPER Store consistently without changing payment or shipping behavior.

4. **PWA, communications, and assistant**
   - Update install metadata and customer-visible email/notification templates.
   - Update explicit product-name references in assistant experiences while retaining company and security boundaries.
   - Verify no secrets, sender addresses, domains, or integration identifiers are altered.

5. **Governance and documentation**
   - Update current product identity guidance in AGENTS.md, storefront README, and brand documentation.
   - Preserve historical ADRs, migration history, audit evidence, and rollback records; annotate only where needed to avoid current-vs-historical ambiguity.

6. **Verification — pending**
   - Run repository-wide residual searches and review every remaining old-name match.
   - Run storefront formatting/lint, typecheck, unit tests, production build, and relevant browser/E2E and security gates.
   - Verify Arabic/English and supported locales, route metadata, PWA manifest, accessibility labels, and customer communications.
   - Confirm no changes to domains, DNS, credentials, environment variables, database schema, payment configuration, or production resources.

7. **Review and release**
   - Publish changes only on this working branch and open a Draft PR after implementation and evidence are ready.
   - Do not merge to main, alter production infrastructure, or deploy until the exact candidate SHA passes required checks and explicit release approval is obtained.
   - Preserve the current production deployment and rollback path throughout.

## 5. Acceptance criteria

- No unintended customer-facing occurrence of the old store name remains in active storefront or customer communications.
- SUPER Store appears consistently in all supported storefront languages and metadata.
- GARHY TECH remains only where company/owner attribution is appropriate.
- Existing logo assets, colors, layout, routes, APIs, integrations, and commerce behavior remain intact.
- Internal identifiers and historical records remain stable unless an individually reviewed compatibility-safe change is approved.
- All required checks pass on the exact candidate SHA; skipped checks are explicitly reported.
- Production remains unchanged until separate release approval.

## 6. Explicit non-goals

- No domain, DNS, repository, package, Cloudflare, Vercel, Supabase, or account renaming.
- No logo redesign, palette redesign, layout redesign, or asset replacement.
- No database migration or customer/order data mutation.
- No payment/shipping integration changes.
- No production deployment or direct modification of main in this plan phase.

## 7. Implementation checkpoint (2026-11-14)

- Updated the active storefront's customer-facing product name to SUPER Store on `chore/super-store-rebrand`.
- Updated Arabic and English locale brand names, plus German, French, Italian, Chinese, Japanese, and Malay locale overrides.
- Updated storefront route titles/descriptions and social metadata, commerce/shipping/payment copy, customer/account/admin screens, header/footer, logo text and accessible labels, and PWA `name`, `short_name`, and description.
- Updated the current product/store identity rule in `AGENTS.md`.
- Preserved the logo image asset and its geometry, company identity (`GARHY TECH`), domains, package/repository identifiers, API/database identifiers, and historical rebranding announcement.
- GitHub Actions push runs were created for the latest commits but reported `startup_failure` with zero jobs exposed by the Jobs API. This is not evidence of a code/test failure and does not count as successful validation. Local lint/typecheck/test/build and browser checks remain pending.
- No PR, merge, production deployment, DNS, or infrastructure change has been performed.
