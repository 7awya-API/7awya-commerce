# HΛW¥A STORE — Product Catalog Specification

**ID:** HAWYA-CATALOG-001 | **Version:** 1.0.0 | **Status:** Code-derived schema; live product records not inspected.

## 1. Catalog authority
The current catalog server functions in apps/storefront/src/lib/api/catalog.functions.ts dynamically import apps/storefront/src/lib/commerce/native-commerce.server.ts. The current inspected code path is native-commerce based. Historical WooCommerce assets remain in the repository, but apps/storefront/README.md still describes WooCommerce as authoritative; mark that statement stale/conflicting until reconciled.

Do not infer database readiness from source code. Production schema, applied migrations and actual catalog records must be inspected directly.

## 2. Product data contract in source
The CatalogProduct type includes:
- id and slug;
- title_ar and title_en;
- brand_name;
- price and compare_at_price;
- image_url and gallery_urls;
- rating and review_count;
- badge: best-seller, trending, new, limited or null;
- free_shipping and fast_delivery;
- automotive_verification evidence or null;
- description_ar and description_en.

Category DTO: id, slug, name_ar, name_en, display_order.  
Brand DTO: id, slug, name, logo_url.

These are types and mappings, not confirmation that real Production records contain every field.

## 3. Homepage product segments
getHomePageData obtains categories, brands, best sellers, new arrivals, recommended products, trending products and store presentation settings. Current source requests up to 8 products for each listed segment. Its flash-deals result is an empty array. Do not create fictitious discount feeds or claim live flash deals are available.

## 4. Error and empty behavior
The public catalog API has a safe-read wrapper. A backend read error may yield an empty fallback list or null product instead of propagating the provider error. Therefore an empty UI can mean backend unavailability, not necessarily a genuinely empty catalog. Make failure and empty states distinguishable. Commerce mutations and checkout must remain fail-closed.

## 5. Canonical 33-category taxonomy
market-experience.ts lists:
phones, computers, tablets, tv, gaming, audio, cameras, wearables, appliances, kitchen, home, fashion, shoes, beauty, perfumes, watches, grocery, baby, toys, sports, agriculturalSeeds, agriculturalPesticides, agriculturalMachinery, irrigationEquipment, automotive, automotiveParts, tools, office, books, travel, apparelManufacturing, localProducts, internationalProducts.

The central file includes Arabic and English labels for these keys. The source test expects a distinct SVG category scene for each key, with HΛW¥Λ orange usage. Check market-experience.ts, category-visuals.ts, public/assets/category-scenes and gt-premium-surface.test.mjs together when changing taxonomy.

## 6. Commercial data rules
- Server/database owns authoritative prices, inventory, payment eligibility, order totals and stock changes.
- Do not trust browser-supplied price, discount or stock values.
- Every product must have stable ID and slug; current product route pattern is /product/$slug.
- Variant changes must use authoritative option, price and stock records.
- Reviews, ratings, badges, sponsored claims, shipping speed and verification must have evidence.
- Automotive verification source requires source reference, verified timestamp and verifier evidence under the existing source test contract.
- Arabic and English copy must refer to the same product record.
- Distinguish settlement currency from estimated local display conversion.
- Never seed QA fixtures into Production.

## 7. Currency conflict
Root README and store policy copy describe USD settlement and local currency as display conversion. The Cloudflare runbook's Worker variables specify OMR. Confirm the live Worker environment and authoritative database values. Do not state the active settlement currency as verified until then.

## 8. Catalog acceptance
- [ ] Production schema and migration ledger inspected.
- [ ] Real categories, brands and products enumerated.
- [ ] Product IDs/slugs stable and unique.
- [ ] Price, stock, variants and currency match database authority.
- [ ] Product images and alt text validated.
- [ ] Empty data distinguished from API failure.
- [ ] Discounts, reviews, stock and badges supported by real evidence.
- [ ] Arabic/English content validated.
- [ ] Preview fixtures isolated from Production.


## 9. Live Production catalog snapshot — 2026-12-17
Read-only query against Supabase project uogjtebmwlholssfejnm found: commerce_products 0; commerce_brands 0; commerce_categories 26 (all active); variants 0; orders/order items 0; carts 445; cart items 0; shipping rates 13; payment methods 1; commerce_admins 0. The only active payment method is cash on delivery.
The live 26-category taxonomy does not match the 33-key front-end taxonomy. Treat the 33 keys as a source/test design contract, not populated Production data. Do not publish fictitious products. Current records cannot substantiate a populated marketplace or completed order flow.
All 13 shipping-rate rows use USD, while Worker GT_COMMERCE_CURRENCY is OMR. Resolve this at the authoritative checkout boundary before taking orders. See PRODUCTION_READ_ONLY_AUDIT.md.
