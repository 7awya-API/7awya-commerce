# ADR: HΛW¥A department domains and storefront service boundaries

- **Date:** 2026-12-15
- **Status:** Proposed architecture; hostname activation is gated on host-aware routing and Preview certification.
- **Scope:** HΛW¥A STORE on GARHY TECH infrastructure.
- **Decision owners:** GARHY TECH platform owner, security and operations.

## 1. Objective

Give each major commercial department a memorable, purpose-specific hostname without splitting the marketplace into unrelated stores or creating multiple sources of truth.

The main storefront remains the unified discovery and checkout experience. Department hostnames become focused entry points with their own navigation context, catalogue filtering, metadata and sitemap. They do not own separate product, inventory, customer, cart or order databases.

A domain is justified for a major business unit with a stable catalogue and ongoing operations. Leaf categories remain paths beneath their parent department; do not create dozens of nearly empty subdomains for every small category.

## 2. Proposed commercial hostname map

| Hostname | Department | Initial route context |
|---|---|---|
| `store.garhy.tech` | HΛW¥A STORE main marketplace | Global marketplace home |
| `electronics.garhy.tech` | Electronics | Electronics department landing |
| `fashion.garhy.tech` | Fashion and apparel | Fashion department landing |
| `home.garhy.tech` | Home, kitchen and appliances | Home department landing |
| `beauty.garhy.tech` | Beauty, fragrance and personal care | Beauty department landing |
| `auto.garhy.tech` | Automotive and parts | Automotive department landing |
| `agro.garhy.tech` | Agriculture, irrigation and machinery | Agriculture department landing |
| `local.garhy.tech` | Local products and makers | Local marketplace landing |
| `global.garhy.tech` | International products | International catalogue landing |

Subcategories remain under the relevant department, for example phones, computers, gaming and audio under Electronics; men, women, children and made-to-order apparel under Fashion; and seeds, crop protection, machinery and irrigation under Agriculture.

## 3. Operational service hostnames

| Hostname | Responsibility | Security boundary |
|---|---|---|
| `accounts.garhy.tech` | Identity entry and authentication hand-off | Host-only session cookies; verified redirect allowlist |
| `seller.garhy.tech` | Seller onboarding, listings, fulfilment and seller statements | Tenant-scoped authorization and audit |
| `admin.garhy.tech` | Platform administration | Cloudflare Access, MFA and least privilege |
| `api.garhy.tech` | Versioned server-side API entry point | Strict CORS allowlist, request auth, rate limits |
| `media.garhy.tech` | Public media delivery and controlled private assets | No public exposure of private seller/customer files |
| `help.garhy.tech` | Help centre and policies | Public read-only content |
| `status.garhy.tech` | Public service status | No operational secrets or internal topology |

The operational service hostnames are not department stores and must not be added to the commerce navigation as if they were product categories.

## 4. Runtime architecture

### Shared application, explicit host registry

Start with one maintained storefront codebase and one production Worker deployment. Add an explicit, server-side allowlist mapping hostnames to department identifiers. Do not derive a department from arbitrary Host headers or accept wildcard hosts.

For a department hostname, the server must:
1. Normalize and validate the request hostname.
2. Resolve it through the explicit registry.
3. Attach a server-owned department context to the request.
4. Filter public category/product queries by the department mapping.
5. keep checkout, cart, user identity and order validation on the existing authoritative commerce services.
6. Return host-specific metadata, canonical URL and robots/sitemap behavior.

Unknown hosts must fail closed or redirect to the canonical storefront; they must never fall through to a guessed department.

### Shared data and transaction invariants

- Keep one authoritative PostgreSQL/Supabase commerce schema.
- Keep global product identities and category relationships consistent across hosts.
- A product may appear in a department only when its authoritative category/department relationship says so.
- The browser never receives service-role credentials and never writes directly to commerce tables.
- Cart, checkout, stock validation and order creation remain server-owned and transactional.
- Department hostnames do not imply independent sellers, legal entities, PSP accounts or payout ledgers. Those capabilities require their own approved architecture and data migration.

### Authentication and isolation

Do not solve cross-subdomain identity by blindly setting cookies for `.garhy.tech`. Prefer a dedicated identity hand-off using short-lived, one-time authorization codes and host-only application sessions. Validate every callback/return URL against an explicit allowlist. The admin host must remain behind Cloudflare Access with MFA and separate privileged authorization.

### Search, cache and media

- Cache only public department/catalogue responses with bounded TTL and explicit invalidation on price, stock or publication changes.
- Never place account, cart, checkout, order or private seller data in a shared cache.
- Keep media URLs versioned and width-aware; use responsive image transformations for product photography.
- Keep API traffic on an explicit API boundary; the UI must not call Supabase with service credentials.

## 5. SEO and migration rules

- Each department hostname must have a unique landing page, meaningful indexable content and verified category membership before it is exposed to crawlers.
- Generate a host-specific XML sitemap and robots.txt; sitemap URLs must contain only canonical URLs for that host.
- Use one canonical URL per indexable page. Do not publish the same product/category page on the main host and multiple department hosts without a deliberate canonical and redirect policy.
- Keep private routes such as account, cart, checkout and administration out of sitemaps.
- Use permanent 301 redirects when an established canonical URL is moved. Preserve inbound links and measure indexed URLs before retiring old paths.
- Supply correct `hreflang` alternates only when equivalent localized pages exist. Do not generate hreflang entries for translations that are not published.

## 6. Cloudflare activation sequence

1. Implement and test the host registry and server-side department context in the app.
2. Add automated tests for unknown-host rejection, department isolation, product/category filtering, canonical URL generation, redirect policy and cache separation.
3. Build an exact-SHA Cloudflare Worker Preview. Verify each candidate hostname in Preview or an isolated test route before touching public DNS.
4. Validate auth callbacks, CORS, CSP, Access policies, sitemap and robots behavior for every hostname.
5. Add each approved hostname as an explicit Worker Custom Domain and verify TLS and routing.
6. Only then publish navigation links and submit each sitemap to search engines.
7. Monitor errors, cache hit ratio, Core Web Vitals and conversion funnel per host. Split a department into a separate Worker only when measured isolation, scaling, deployment or security needs justify it.

No wildcard DNS, bulk DNS changes or new Custom Domains are created by this ADR. Production hostnames remain inactive until the host-aware application code and Preview checks pass.

## 7. Performance release gates

- Core Web Vitals at the 75th percentile: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
- Separate mobile and desktop lab runs for the homepage, department landing, catalogue, product detail and authentication routes.
- Validate at 320, 360, 390, 430, 768, 1024 and 1440 CSS pixels.
- Check layout stability through at least one full hero rotation and after all deferred components load.
- Check keyboard navigation, focus order, 44px minimum interactive targets and Arabic RTL/English LTR.
- No preview is indexable; Preview responses must carry noindex/no-store protection.
- No production DNS or Worker routing change until all gates pass and the owner approves the release.

## 8. Explicit non-goals

- Creating a separate database, storefront repository or independent checkout for every department.
- Creating a subdomain for every leaf category.
- Copying another marketplace's branding, layout, text, software or commercial terms.
- Inventing products, suppliers, availability, prices, ratings, sellers or delivery promises.
- Enabling payments, seller settlement or payouts by adding a hostname.
