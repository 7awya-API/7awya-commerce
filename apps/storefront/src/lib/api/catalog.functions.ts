import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Product } from "@/contexts/commerce-context";
import type { AutomotiveVerificationEvidence } from "@/lib/commerce/automotive-verification";

/* ============================================================
   PUBLIC CATALOG CONTRACT
============================================================ */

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

/* ============================================================
   WOO STORE API TYPES
============================================================ */

type WooStoreImage = {
  id: number;
  src: string;
  thumbnail?: string;
  alt?: string;
};

type WooStorePrice = {
  currency_code: string;
  currency_minor_unit: number;
  price: string;
  regular_price: string;
  sale_price: string;
};

type WooStoreBrand = {
  id: number;
  name: string;
  slug: string;
  image?: WooStoreImage | null;
};

type WooStoreCategory = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent: number;
  count: number;
  image?: WooStoreImage | null;
};

type WooStoreProduct = {
  id: number;
  name: string;
  slug: string;
  summary?: string;
  short_description?: string;
  description?: string;
  on_sale: boolean;
  prices: WooStorePrice;
  average_rating: string;
  review_count: number;
  images: WooStoreImage[];
  is_purchasable: boolean;
  is_in_stock: boolean;
  brands?: Array<Pick<WooStoreBrand, "id" | "name" | "slug">>;
};

type WooResult<T> = {
  data: T;
  total: number | null;
};

/* ============================================================
   MAP HELPERS
============================================================ */

/** Map a CatalogProduct into the Product shape used by ProductCard/cart UI. */
export function toProduct(p: CatalogProduct, lang: string): Product {
  const l = lang === "en" ? "en" : "ar";
  return {
    id: p.id,
    slug: p.slug,
    title: l === "ar" ? p.title_ar : p.title_en,
    brand: p.brand_name ?? undefined,
    price: Number(p.price),
    compareAt: p.compare_at_price ? Number(p.compare_at_price) : undefined,
    image: p.image_url,
    imageAlt: l === "ar" ? p.title_ar : p.title_en,
    rating: p.rating,
    reviews: p.review_count,
    badge: p.badge ?? undefined,
    freeShipping: p.free_shipping,
    fastDelivery: p.fast_delivery,
    automotiveVerification: p.automotive_verification ?? undefined,
  };
}

function moneyFromMinorUnits(value: string, minorUnit: number): number {
  const raw = Number(value);
  if (!Number.isFinite(raw)) return 0;
  return raw / 10 ** Math.max(0, minorUnit);
}

function mapWooProduct(
  product: WooStoreProduct,
  badge: CatalogProduct["badge"] = null,
): CatalogProduct {
  const minorUnit = product.prices.currency_minor_unit ?? 2;
  const price = moneyFromMinorUnits(product.prices.price, minorUnit);
  const regularPrice = moneyFromMinorUnits(product.prices.regular_price, minorUnit);
  const compareAt = regularPrice > price ? regularPrice : null;
  const images = product.images ?? [];
  const firstImage = images[0]?.src ?? "";
  const description = product.description || product.short_description || product.summary || null;

  // WooCommerce is now the catalog source of truth. WordPress localization will
  // eventually provide locale-specific values. Until that contract exists, the
  // authoritative Woo product name/description is intentionally mirrored rather
  // than falling back to stale Supabase translations.
  return {
    id: String(product.id),
    slug: product.slug,
    title_ar: product.name,
    title_en: product.name,
    brand_name: product.brands?.[0]?.name ?? null,
    price,
    compare_at_price: compareAt,
    image_url: firstImage,
    gallery_urls: images.map((image) => image.src).filter(Boolean),
    rating: Number(product.average_rating) || 0,
    review_count: product.review_count ?? 0,
    badge,
    free_shipping: false,
    fast_delivery: false,
    automotive_verification: null,
    description_ar: description,
    description_en: description,
  };
}

function mapWooCategory(category: WooStoreCategory, index: number): CatalogCategory {
  return {
    id: String(category.id),
    slug: category.slug,
    name_ar: category.name,
    name_en: category.name,
    display_order: index,
  };
}

function mapWooBrand(brand: WooStoreBrand): CatalogBrand {
  return {
    id: String(brand.id),
    slug: brand.slug,
    name: brand.name,
    logo_url: brand.image?.src ?? null,
  };
}

/* ============================================================
   WOO STORE API CLIENT

   WooCommerce Store API is the customer-facing, unauthenticated API for
   products, categories, brands, cart and checkout. No consumer secret is sent
   to the browser or embedded in the storefront bundle.
============================================================ */

function resolveStoreApiBase(): string {
  const explicit = process.env.GT_WOOCOMMERCE_STORE_API_BASE?.trim();
  const wordpressOrigin = process.env.GT_WORDPRESS_ORIGIN?.trim();
  const raw =
    explicit ||
    (wordpressOrigin ? `${wordpressOrigin.replace(/\/$/, "")}/wp-json/wc/store/v1` : "");

  if (!raw) {
    console.warn(
      "[catalog] GT_WOOCOMMERCE_STORE_API_BASE / GT_WORDPRESS_ORIGIN is not configured; returning empty catalog data.",
    );
    return "";
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Invalid WooCommerce Store API URL configuration.");
  }

  const localDevelopmentHost =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1" ||
    url.hostname.endsWith(".test");

  if (url.protocol !== "https:" && !(url.protocol === "http:" && localDevelopmentHost)) {
    throw new Error("WooCommerce Store API must use HTTPS outside local development.");
  }

  return url.toString().replace(/\/$/, "");
}

async function wooGet<T>(path: string, params: Record<string, string> = {}): Promise<WooResult<T>> {
  const base = resolveStoreApiBase();
  if (!base) return { data: [] as T, total: 0 };

  const query = new URLSearchParams(params);
  const endpoint = `${base}/${path.replace(/^\//, "")}${query.size ? `?${query.toString()}` : ""}`;

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      if (response.status === 404) return { data: null as T, total: 0 };
      console.error(`[catalog] Woo Store API ${response.status} for ${path}:`, body.slice(0, 500));
      return { data: [] as T, total: 0 };
    }

    const totalHeader = response.headers.get("x-wp-total");
    const parsedTotal = totalHeader === null ? NaN : Number(totalHeader);
    return {
      data: (await response.json()) as T,
      total: Number.isFinite(parsedTotal) ? parsedTotal : null,
    };
  } catch (error) {
    console.error(`[catalog] Woo Store API request failed for ${path}:`, error);
    return { data: [] as T, total: 0 };
  }
}

async function fetchProducts(
  params: Record<string, string>,
  limit = 8,
  offset = 0,
  badge: CatalogProduct["badge"] = null,
): Promise<{ products: CatalogProduct[]; total: number }> {
  const result = await wooGet<WooStoreProduct[]>("products", {
    per_page: String(limit),
    offset: String(offset),
    ...params,
  });
  const rows = Array.isArray(result.data) ? result.data : [];
  return {
    products: rows.map((product) => mapWooProduct(product, badge)),
    total: result.total ?? offset + rows.length,
  };
}

async function fetchCategories(): Promise<CatalogCategory[]> {
  const result = await wooGet<WooStoreCategory[]>("products/categories", {
    per_page: "100",
    hide_empty: "true",
    order: "asc",
    orderby: "name",
  });
  const rows = Array.isArray(result.data) ? result.data : [];
  return rows.map(mapWooCategory);
}

async function fetchBrands(): Promise<CatalogBrand[]> {
  const result = await wooGet<WooStoreBrand[]>("products/brands", {
    per_page: "100",
    hide_empty: "true",
    order: "asc",
    orderby: "name",
  });
  const rows = Array.isArray(result.data) ? result.data : [];
  return rows.map(mapWooBrand);
}

/* ============================================================
   SERVER FUNCTIONS
============================================================ */

export const getHomePageData = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomePageData> => {
    const [categories, brands, bestSellers, newArrivals, recommended, trending] = await Promise.all(
      [
        fetchCategories(),
        fetchBrands(),
        fetchProducts({ order: "desc", orderby: "popularity" }, 8, 0, "best-seller"),
        fetchProducts({ order: "desc", orderby: "date" }, 8, 0, "new"),
        fetchProducts({ featured: "true", order: "desc", orderby: "date" }, 8),
        fetchProducts({ order: "desc", orderby: "rating" }, 8, 0, "trending"),
      ],
    );

    return {
      categories,
      brands,
      // Promotional copy is intentionally not synthesized from product data.
      // A dedicated WordPress merchandising contract can populate this later.
      flashDeals: [],
      bestSellers: bestSellers.products,
      newArrivals: newArrivals.products,
      recommended: recommended.products,
      trending: trending.products,
    };
  },
);

export const getProductBySlug = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(200) }))
  .handler(async ({ data }): Promise<CatalogProduct | null> => {
    const result = await wooGet<WooStoreProduct | null>(
      `products/${encodeURIComponent(data.slug)}`,
    );
    if (!result.data || Array.isArray(result.data)) return null;
    return mapWooProduct(result.data);
  });

export const getCatalogProducts = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().max(200).optional(),
      limit: z.number().min(1).max(100).default(24),
      offset: z.number().min(0).default(0),
    }),
  )
  .handler(async ({ data }) => {
    const params: Record<string, string> = {
      order: "desc",
      orderby: "popularity",
    };
    if (data.category) params.category = data.category;

    const result = await fetchProducts(params, data.limit, data.offset);
    return result;
  });

export const getNavCategories = createServerFn({ method: "GET" }).handler(
  async (): Promise<CatalogCategory[]> => fetchCategories(),
);
