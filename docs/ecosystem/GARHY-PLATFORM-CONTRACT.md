# GARHY TECH Platform Integration Contract — GT Marketplace

**Contract version:** 1.0  
**Baseline:** 16 December 2026  
**Platform registry:** `gar7y-tech/garhy-platform` — Draft PR #224

## Product ownership
GT Marketplace remains an independent commerce product in this repository. The repository name is historical while the product is transitioning to the native headless storefront. The active storefront Worker at `store.garhy.tech` remains independently deployed. Do not infer that the Pages project with the historical repository name is the production publisher.

## Current identity and security boundary
The storefront currently attaches Supabase bearer tokens to protected server functions and validates claims server-side. Preserve customer account sessions, OTP/recovery behavior, session boundaries, and protected route authorization.

The canonical GARHY identity facade at `https://id.garhy.tech` may become an OIDC integration point only through a separately tested server-side relying-party adapter. Do not change the issuer, token audiences, redirects, session cookies, recovery URLs, or customer-facing access flows as part of documentation-only platform integration.

Customer authentication is not privileged commerce authorization. The server-only commerce service credential must never reach browser code, client bundles, logs, test fixtures, or public artifacts.

## Data ownership
Native commerce services and the dedicated commerce schema remain authoritative for catalog, prices, inventory, carts, shipping, payment eligibility, checkout, and orders as documented by the current native-commerce architecture. The browser must not directly mutate privileged commerce tables. WordPress/WooCommerce assets remain a rollback/history boundary until separate parity evidence and explicit decommission approval exist.

No other GARHY product may query or write marketplace commerce tables directly. Cross-product data exchange must use a minimal, versioned, authenticated API contract.

## Brand and runtime preservation
Preserve GT Marketplace storefront UX, Arabic RTL/English LTR behavior, commerce workflows, accessibility requirements, and existing approved design tokens. Shared platform design tokens must not flatten the storefront's product-specific behavior or branding.

## Delivery policy
Cloudflare Workers Builds owns production storefront Worker build/deploy. GitHub Actions are validation-only. Do not use the old Pages project as a publisher without inspecting and proving its configuration, and do not re-enable retired Vercel production paths as part of this unification.

## Required gates before integration
1. Reverify the active Store Worker, exact source SHA, bindings, custom domain, and preview protection.
2. Validate the native commerce server boundary, customer auth, idempotent checkout, stock/order integrity, and payment/shipping readiness.
3. Run Arabic/English browser checks, mobile/accessibility tests, and production security headers.
4. Preserve WordPress rollback assets and prove exact-SHA preview/rollback before any production cutover.
5. Obtain explicit approval before changing customer authentication, commerce schema, secrets, routes, domains, or production publisher.

**Current status:** Contract documented. No commerce data, customer auth, Access policy, Worker deployment, route, secret, or legacy rollback asset changed.

## Relationship to historical consolidation proposal
The earlier single-monorepo proposal in this repository is not the canonical integration decision. The current GARHY platform contract selects a hybrid six-repository model: shared platform contracts belong in `garhy-platform`, while marketplace remains an independent product repository and runtime. This does not rename or move this repository.
