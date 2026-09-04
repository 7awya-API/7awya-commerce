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

type CachedWooResult = {
  freshUntil: number;
  staleUntil: number;
  value: WooResult<unknown>;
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

const WOO_READ_CACHE_TTL_MS = 15_000;
const WOO_STALE_IF_ERROR_MS = 5 * 60_000;
const WOO_MAX_ATTEMPTS = 3;
const WOO_RETRY_BASE_MS = 300;
const WOO_MAX_RETRY_DELAY_MS = 3_000;
const wooReadCache = new Map<string, CachedWooResult>();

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

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function retryDelayMilliseconds(response: Response, attempt: number): number {
  const retryAfter = response.headers.get("retry-after")?.trim();
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1_000, WOO_MAX_RETRY_DELAY_MS);
    }

    const date = Date.parse(retryAfter);
    if (Number.isFinite(date)) {
      return Math.max(0, Math.min(date - Date.now(), WOO_MAX_RETRY_DELAY_MS));
    }
  }

  return Math.min(WOO_RETRY_BASE_MS * 2 ** attempt, WOO_MAX_RETRY_DELAY_MS);
}

function cachedWooResult<T>(endpoint: string, allowStale = false): WooResult<T> | null {
  const entry = wooReadCache.get(endpoint);
  if (!entry) return null;
  const deadline = allowStale ? entry.staleUntil : entry.freshUntil;
  if (Date.now() >= deadline) {
    if (Date.now() >= entry.staleUntil) wooReadCache.delete(endpoint);
    return null;
  }
  return entry.value as WooResult<T>;
}

function rememberWooResult<T>(endpoint: string, value: WooResult<T>): void {
  const now = Date.now();
  wooReadCache.set(endpoint, {
    freshUntil: now + WOO_READ_CACHE_TTL_MS,
    staleUntil: now + WOO_STALE_IF_ERROR_MS,
    value: value as WooResult<unknown>,
  });
}

async function wooGet<T>(path: string, params: Record<string, string> = {}): Promise<WooResult<T>> {
  const base = resolveStoreApiBase();
  if (!base) return { data: [] as T, total: 0 };

  const query = new URLSearchParams(params);
  const endpoint = `${base}/${path.replace(/^\//, "")}${query.size ? `?${query.toString()}` : ""}`;
  const fresh = cachedWooResult<T>(endpoint);
  if (fresh) return fresh;

  let lastStatus: number | null = null;

  for (let attempt = 0; attempt < WOO_MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });

      lastStatus = response.status;

      if (response.status === 404) return { data: null as T, total: 0 };

      if (response.status === 429 || response.status >= 500) {
        if (attempt < WOO_MAX_ATTEMPTS - 1) {
          await sleep(retryDelayMilliseconds(response, attempt));
          continue;
        }

        const stale = cachedWooResult<T>(endpoint, true);
        if (stale) {
          console.warn(
            `[catalog] Woo Store API ${response.status} for ${path}; serving stale data.`,
          );
          return stale;
        }

        console.warn(
          `[catalog] Woo Store API ${response.status} for ${path} after ${WOO_MAX_ATTEMPTS} attempts; returning empty data.`,
        );
        return { data: [] as T, total: 0 };
      }

      if (!response.ok) {
        console.error(
          `[catalog] Woo Store API ${response.status} for ${path}; content-type=${response.headers.get("content-type") ?? "unknown"}.`,
        );
        return { data: [] as T, total: 0 };
      }

      const totalHeader = response.headers.get("x-wp-total");
      const parsedTotal = totalHeader === null ? NaN : Number(totalHeader);
      const value: WooResult<T> = {
        data: (await response.json()) as T,
        total: Number.isFinite(parsedTotal) ? parsedTotal : null,
      };
      rememberWooResult(endpoint, value);
      return value;
    } catch (error) {
      if (attempt < WOO_MAX_ATTEMPTS - 1) {
        await sleep(Math.min(WOO_RETRY_BASE_MS * 2 ** attempt, WOO_MAX_RETRY_DELAY_MS));
        continue;
      }

      const stale = cachedWooResult<T>(endpoint, true);
      if (stale) {
        console.warn(`[catalog] Woo Store API request failed for ${path}; serving stale data.`);
        return stale;
      }

      const reason = error instanceof Error ? error.message : "unknown error";
      console.error(
        `[catalog] Woo Store API request failed for ${path} after ${WOO_MAX_ATTEMPTS} attempts${lastStatus ? ` (last status ${lastStatus})` : ""}: ${reason}`,
      );
      return { data: [] as T, total: 0 };
    }
  }

  return { data: [] as T, total: 0 };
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
    // Keep WooCommerce read concurrency intentionally bounded. A cold home-page
    // render previously sent six simultaneous Store API requests and could trip
    // upstream rate limits. Two-at-a-time preserves responsiveness without
    // stampeding the commerce origin.
    const [categories, brands] = await Promise.all([fetchCategories(), fetchBrands()]);
    const [bestSellers, newArrivals] = await Promise.all([
      fetchProducts({ order: "desc", orderby: "popularity" }, 8, 0, "best-seller"),
      fetchProducts({ order: "desc", orderby: "date" }, 8, 0, "new"),
    ]);
    const [recommended, trending] = await Promise.all([
      fetchProducts({ featured: "true", order: "desc", orderby: "date" }, 8),
      fetchProducts({ order: "desc", orderby: "rating" }, 8, 0, "trending"),
    ]);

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
