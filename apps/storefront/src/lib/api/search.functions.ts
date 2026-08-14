import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { CatalogProduct } from "@/lib/api/catalog.functions";

type WooStoreImage = { src: string };
type WooStorePrice = {
  currency_minor_unit: number;
  price: string;
  regular_price: string;
};
type WooStoreProduct = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  short_description?: string;
  summary?: string;
  prices: WooStorePrice;
  average_rating: string;
  review_count: number;
  images?: WooStoreImage[];
  brands?: Array<{ name: string }>;
};

function resolveStoreApiBase(): string {
  const explicit = process.env.GT_WOOCOMMERCE_STORE_API_BASE?.trim();
  const wordpressOrigin = process.env.GT_WORDPRESS_ORIGIN?.trim();
  const raw =
    explicit ||
    (wordpressOrigin ? `${wordpressOrigin.replace(/\/$/, "")}/wp-json/wc/store/v1` : "");

  if (!raw) return "";

  const url = new URL(raw);
  const local =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1" ||
    url.hostname.endsWith(".test");

  if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) {
    throw new Error("WooCommerce Store API must use HTTPS outside local development.");
  }

  return url.toString().replace(/\/$/, "");
}

function money(value: string, minorUnit: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed / 10 ** Math.max(0, minorUnit || 0) : 0;
}

function mapProduct(product: WooStoreProduct): CatalogProduct {
  const minor = product.prices.currency_minor_unit ?? 2;
  const price = money(product.prices.price, minor);
  const regular = money(product.prices.regular_price, minor);
  const images = product.images ?? [];
  const description = product.description || product.short_description || product.summary || null;

  return {
    id: String(product.id),
    slug: product.slug,
    title_ar: product.name,
    title_en: product.name,
    brand_name: product.brands?.[0]?.name ?? null,
    price,
    compare_at_price: regular > price ? regular : null,
    image_url: images[0]?.src ?? "",
    gallery_urls: images.map((image) => image.src).filter(Boolean),
    rating: Number(product.average_rating) || 0,
    review_count: product.review_count ?? 0,
    badge: null,
    free_shipping: false,
    fast_delivery: false,
    description_ar: description,
    description_en: description,
  };
}

export const searchCatalogProducts = createServerFn({ method: "GET" })
  .validator(
    z.object({
      query: z.string().trim().min(1).max(120),
      page: z.number().int().min(1).max(100).default(1),
      perPage: z.number().int().min(1).max(24).default(24),
    }),
  )
  .handler(async ({ data }) => {
    const base = resolveStoreApiBase();
    if (!base) return { products: [] as CatalogProduct[], total: 0, page: data.page };

    const params = new URLSearchParams({
      search: data.query,
      page: String(data.page),
      per_page: String(data.perPage),
      orderby: "relevance",
      order: "desc",
    });

    const response = await fetch(`${base}/products?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(`[search] Woo Store API returned ${response.status}`);
      return { products: [] as CatalogProduct[], total: 0, page: data.page };
    }

    const rows = (await response.json()) as WooStoreProduct[];
    const total = Number(response.headers.get("x-wp-total") ?? rows.length);

    return {
      products: Array.isArray(rows) ? rows.map(mapProduct) : [],
      total: Number.isFinite(total) ? total : rows.length,
      page: data.page,
    };
  });
