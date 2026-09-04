import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { Product } from "@/contexts/commerce-context";
import type { AutomotiveVerificationEvidence } from "@/lib/commerce/automotive-verification";
import { logWarn } from "@/lib/observability";

export type CatalogCategory = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  display_order: number;
};

export type CatalogBrand = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
};

export type CatalogFlashDeal = {
  id: string;
  label_ar: string;
  label_en: string;
  hint_ar: string;
  hint_en: string;
  discount_pct: string;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  brand_name: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string;
  gallery_urls: string[];
  rating: number;
  review_count: number;
  badge: "best-seller" | "trending" | "new" | "limited" | null;
  free_shipping: boolean;
  fast_delivery: boolean;
  automotive_verification: AutomotiveVerificationEvidence | null;
  description_ar: string | null;
  description_en: string | null;
};

export type HomePageData = {
  categories: CatalogCategory[];
  brands: CatalogBrand[];
  flashDeals: CatalogFlashDeal[];
  bestSellers: CatalogProduct[];
  newArrivals: CatalogProduct[];
  recommended: CatalogProduct[];
  trending: CatalogProduct[];
};

export function toProduct(product: CatalogProduct, lang: string): Product {
  const locale = lang === "en" ? "en" : "ar";
  return {
    id: product.id,
    slug: product.slug,
    title: locale === "ar" ? product.title_ar : product.title_en,
    brand: product.brand_name ?? undefined,
    price: Number(product.price),
    compareAt: product.compare_at_price !== null ? Number(product.compare_at_price) : undefined,
    image: product.image_url,
    imageAlt: locale === "ar" ? product.title_ar : product.title_en,
    rating: product.rating,
    reviews: product.review_count,
    badge: product.badge ?? undefined,
    freeShipping: product.free_shipping,
    fastDelivery: product.fast_delivery,
    automotiveVerification: product.automotive_verification ?? undefined,
  };
}

async function service() {
  return import("@/lib/commerce/native-commerce.server");
}

function emptyHomePageData(): HomePageData {
  return {
    categories: [],
    brands: [],
    flashDeals: [],
    bestSellers: [],
    newArrivals: [],
    recommended: [],
    trending: [],
  };
}

async function safePublicCatalogRead<T>(
  operation: string,
  fallback: T,
  read: () => Promise<T>,
): Promise<T> {
  try {
    return await read();
  } catch {
    // Public discovery must remain renderable during a commerce outage or a
    // deliberately clean local environment. We do not log provider payloads or
    // credentials here. Release readiness and all commerce mutations remain
    // fail-closed, so this availability fallback cannot make Production green.
    logWarn("commerce.catalog.read_unavailable", { operation });
    return fallback;
  }
}

export const getHomePageData = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomePageData> =>
    safePublicCatalogRead("home", emptyHomePageData(), async () => {
      const commerce = await service();
      const [categories, brands] = await Promise.all([
        commerce.listNativeCategories(),
        commerce.listNativeBrands(),
      ]);

      // Read concurrency remains intentionally bounded. GARHY owns the backend,
      // but the storefront should still avoid generating unnecessary origin load.
      const [bestSellers, newArrivals] = await Promise.all([
        commerce.listNativeProducts({ segment: "best-seller", limit: 8 }),
        commerce.listNativeProducts({ segment: "new", limit: 8 }),
      ]);
      const [recommended, trending] = await Promise.all([
        commerce.listNativeProducts({ segment: "recommended", limit: 8 }),
        commerce.listNativeProducts({ segment: "trending", limit: 8 }),
      ]);

      return {
        categories,
        brands,
        // GARHY does not synthesize promotions. This remains empty until an
        // administrator configures an authoritative promotion contract.
        flashDeals: [],
        bestSellers: bestSellers.products,
        newArrivals: newArrivals.products,
        recommended: recommended.products,
        trending: trending.products,
      };
    }),
);

export const getProductBySlug = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().trim().min(1).max(200) }))
  .handler(async ({ data }): Promise<CatalogProduct | null> =>
    safePublicCatalogRead("product", null, async () => {
      const commerce = await service();
      return commerce.findNativeProductBySlug(data.slug);
    }),
  );

export const getCatalogProducts = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().trim().max(200).optional(),
      limit: z.number().int().min(1).max(100).default(24),
      offset: z.number().int().min(0).default(0),
    }),
  )
  .handler(async ({ data }): Promise<{ products: CatalogProduct[]; total: number }> =>
    safePublicCatalogRead("catalog", { products: [], total: 0 }, async () => {
      const commerce = await service();
      return commerce.listNativeProducts({
        segment: "all",
        categorySlug: data.category,
        limit: data.limit,
        offset: data.offset,
      });
    }),
  );

export const getNavCategories = createServerFn({ method: "GET" }).handler(
  async (): Promise<CatalogCategory[]> =>
    safePublicCatalogRead("navigation", [], async () => {
      const commerce = await service();
      return commerce.listNativeCategories();
    }),
);
