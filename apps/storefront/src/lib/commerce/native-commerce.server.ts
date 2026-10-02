import { createHash, randomBytes } from "node:crypto";
import process from "node:process";
import { assertPreviewSupabaseUrlIsIsolated } from "../../integrations/supabase/preview-isolation.ts";

export type NativeCatalogCategory = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  display_order: number;
};

export type NativeCatalogBrand = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
};

export type NativeCatalogProduct = {
  id: string;
  sku?: string | null;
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
  automotive_verification: null;
  description_ar: string | null;
  description_en: string | null;
};

export type NativeCartLine = {
  key: string;
  productId: string;
  quantity: number;
  name: string;
  slug: string;
  permalink: string;
  image: { src: string; alt: string };
  price: number;
  regularPrice: number | null;
};

export type NativeShippingRate = {
  packageId: number;
  rateId: string;
  name: string;
  description: string;
  deliveryTime: string;
  price: number;
  selected: boolean;
  currencyCode: string;
  currencySymbol: string;
};

export type NativeCartSnapshot = {
  cartToken: string;
  lines: NativeCartLine[];
  count: number;
  subtotal: number;
  shippingTotal: number;
  total: number;
  currencyCode: string;
  currencySymbol: string;
  needsShipping: boolean;
  hasCalculatedShipping: boolean;
  shippingRates: NativeShippingRate[];
  paymentMethods: string[];
};

export type NativePaymentMethod = {
  id: string;
  title: string;
  description: string;
  requiresFields: boolean;
  headlessSupported: boolean;
};

export type NativeCheckoutResult = {
  orderId: number;
  orderKey: string;
  status: string;
  paymentStatus: string;
  redirectUrl: string;
};

export type NativeCustomerOrder = {
  orderNumber: number;
  status: string;
  paymentStatus: string;
  total: number;
  currencyCode: string;
  createdAt: string;
};

type CustomerOrderRow = {
  order_number: number;
  status: string;
  payment_status: string;
  total: number | string;
  currency_code: string;
  created_at: string;
};

function mapCustomerOrder(row: CustomerOrderRow): NativeCustomerOrder {
  return {
    orderNumber: Number(row.order_number),
    status: row.status,
    paymentStatus: row.payment_status,
    total: Number(row.total),
    currencyCode: row.currency_code,
    createdAt: row.created_at,
  };
}

export type NativeAddress = {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  phone: string;
  email?: string;
};

type ProductSegment = "all" | "best-seller" | "new" | "recommended" | "trending";

type ProductRow = {
  id: number;
  sku?: string | null;
  slug: string;
  title_ar: string;
  title_en: string;
  brand_name: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  primary_image_url: string;
  gallery_urls: string[] | null;
  rating_average: number | string;
  review_count: number;
  badge: NativeCatalogProduct["badge"];
  free_shipping: boolean;
  fast_delivery: boolean;
  stock_quantity: number;
  requires_shipping: boolean;
  currency_code: string;
  description_ar: string | null;
  description_en: string | null;
};

type CartRow = {
  id: string;
  currency_code: string;
  shipping_address: Record<string, unknown>;
  selected_shipping_rate_id: number | null;
};

type CartItemRow = {
  id: string;
  cart_id: string;
  product_id: number;
  quantity: number;
};

type ShippingRateRow = {
  id: number;
  country_code: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  delivery_time_ar: string;
  delivery_time_en: string;
  price: number | string;
  currency_code: string;
  is_active: boolean;
};

type PaymentMethodRow = {
  id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  requires_fields: boolean;
  headless_supported: boolean;
  is_active: boolean;
};

const fixtureCarts = new Map<string, Map<number, number>>();
const fixtureAddresses = new Map<string, { billing: NativeAddress; shipping: NativeAddress }>();
const fixtureShipping = new Map<string, string>();
let fixtureOrderSequence = 900000;

function fixtureMode(): boolean {
  const enabled = process.env.GT_COMMERCE_FIXTURE_MODE === "1";
  if (enabled && process.env.VERCEL_ENV === "production") {
    throw new Error("GARHY commerce fixture mode is forbidden in production.");
  }
  return enabled;
}

function commerceCurrency(): string {
  const value = (process.env.GT_COMMERCE_CURRENCY || "OMR").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(value)) throw new Error("Invalid GT_COMMERCE_CURRENCY configuration.");
  return value;
}

function serviceConfig(): { url: string; key: string } {
  const url = assertPreviewSupabaseUrlIsIsolated(
    (process.env.SUPABASE_URL || "").trim().replace(/\/$/, ""),
    process.env.VERCEL_ENV,
  );
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) {
    throw new Error("GARHY Commerce is not configured on this server.");
  }
  const parsed = new URL(url);
  const isolatedLoopback =
    process.env.CI === "true" &&
    process.env.GT_COMMERCE_TEST_MODE === "1" &&
    process.env.VERCEL_ENV !== "production" &&
    parsed.protocol === "http:" &&
    parsed.hostname === "127.0.0.1";
  if (parsed.protocol !== "https:" && !isolatedLoopback)
    throw new Error("GARHY Commerce database URL must use HTTPS.");
  return { url: parsed.toString().replace(/\/$/, ""), key };
}

function serviceHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const { key } = serviceConfig();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    ...extra,
  };
}

async function safeProviderError(response: Response, action: string): Promise<never> {
  // Provider bodies can contain customer data or internal database details.
  // Never serialize them through a server function or an application log.
  await response.body?.cancel().catch(() => undefined);
  throw new Error(`${action} failed (${response.status})`);
}

async function restRows<T>(table: string, params: Record<string, string>): Promise<T[]> {
  const { url } = serviceConfig();
  const query = new URLSearchParams(params);
  const response = await fetch(`${url}/rest/v1/${table}?${query.toString()}`, {
    headers: serviceHeaders(),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return safeProviderError(response, `Read ${table}`);
  return (await response.json()) as T[];
}

async function rpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { url } = serviceConfig();
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: serviceHeaders(),
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return safeProviderError(response, `Commerce operation ${name}`);
  return (await response.json()) as T;
}

/** Atomic database counter shared by every serverless instance. */
export async function takeNativeHanaRequest(input: {
  scope: "hana-guest" | "hana-member" | "hana-global";
  subjectHash: string;
  limit: number;
  windowSeconds: number;
}): Promise<boolean> {
  const allowed = await rpc<unknown>("garhy_hana_take_request", {
    p_scope: input.scope,
    p_subject_hash: input.subjectHash,
    p_limit: input.limit,
    p_window_seconds: input.windowSeconds,
  });
  return allowed === true;
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function freshCartToken(): string {
  return randomBytes(32).toString("base64url");
}

function normalizeToken(token?: string): string {
  const value = token?.trim();
  if (!value) return freshCartToken();
  if (value.length > 4096) throw new Error("Invalid GARHY cart token.");
  return value;
}

function fixtureImage(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480"><rect width="480" height="480" rx="48" fill="#f4f7fb"/><rect x="92" y="92" width="296" height="296" rx="44" fill="#1f5fae"/><text x="240" y="250" text-anchor="middle" font-family="Arial" font-size="28" fill="white">GARHY QA</text><text x="240" y="290" text-anchor="middle" font-family="Arial" font-size="18" fill="white">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const fixtureCategories: NativeCatalogCategory[] = [
  {
    id: "1",
    slug: "electronics",
    name_ar: "إلكترونيات — QA",
    name_en: "Electronics — QA",
    display_order: 1,
  },
  {
    id: "2",
    slug: "automotive",
    name_ar: "سيارات — QA",
    name_en: "Automotive — QA",
    display_order: 2,
  },
  {
    id: "3",
    slug: "agriculture",
    name_ar: "زراعة — QA",
    name_en: "Agriculture — QA",
    display_order: 3,
  },
];

const fixtureBrands: NativeCatalogBrand[] = [
  { id: "1", slug: "garhy-tech-qa", name: "GARHY TECH QA", logo_url: null },
];

const fixtureProducts: Array<
  NativeCatalogProduct & {
    stock: number;
    requiresShipping: boolean;
    category: string;
  }
> = Array.from({ length: 8 }, (_, index) => ({
  id: String(index + 1),
  slug: `garhy-native-qa-${index + 1}`,
  title_ar: `منتج GARHY للاختبار ${index + 1}`,
  title_en: `GARHY native QA product ${index + 1}`,
  brand_name: "GARHY TECH QA",
  price: 49 + index * 7,
  compare_at_price: index % 3 === 0 ? 69 + index * 7 : null,
  image_url: fixtureImage(String(index + 1)),
  gallery_urls: [],
  rating: 0,
  review_count: 0,
  badge: index === 0 ? "new" : null,
  free_shipping: false,
  fast_delivery: false,
  automotive_verification: null,
  description_ar: "بيانات اختبار معزولة وليست بيانات تجارية حقيقية.",
  description_en: "Isolated QA fixture data; not commercial production data.",
  stock: 25,
  requiresShipping: true,
  category: fixtureCategories[index % fixtureCategories.length]!.slug,
}));

function mapProduct(row: ProductRow): NativeCatalogProduct {
  return {
    id: String(row.id),
    sku: row.sku ?? null,
    slug: row.slug,
    title_ar: row.title_ar,
    title_en: row.title_en,
    brand_name: row.brand_name,
    price: Number(row.price),
    compare_at_price: row.compare_at_price === null ? null : Number(row.compare_at_price),
    image_url: row.primary_image_url || "",
    gallery_urls: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
    rating: Number(row.rating_average) || 0,
    review_count: Number(row.review_count) || 0,
    badge: row.badge,
    free_shipping: Boolean(row.free_shipping),
    fast_delivery: Boolean(row.fast_delivery),
    automotive_verification: null,
    description_ar: row.description_ar,
    description_en: row.description_en,
  };
}

export async function listNativeCategories(): Promise<NativeCatalogCategory[]> {
  if (fixtureMode()) return fixtureCategories;
  const rows = await restRows<{
    id: number;
    slug: string;
    name_ar: string;
    name_en: string;
    display_order: number;
  }>("commerce_categories", {
    select: "id,slug,name_ar,name_en,display_order",
    is_active: "eq.true",
    order: "display_order.asc,id.asc",
    limit: "200",
  });
  return rows.map((row) => ({ ...row, id: String(row.id) }));
}

export async function listNativeBrands(): Promise<NativeCatalogBrand[]> {
  if (fixtureMode()) return fixtureBrands;
  const rows = await restRows<{
    id: number;
    slug: string;
    name: string;
    logo_url: string | null;
  }>("commerce_brands", {
    select: "id,slug,name,logo_url",
    is_active: "eq.true",
    order: "display_order.asc,id.asc",
    limit: "200",
  });
  return rows.map((row) => ({ ...row, id: String(row.id) }));
}

export async function listNativeProducts(
  options: {
    segment?: ProductSegment;
    categorySlug?: string;
    limit?: number;
    offset?: number;
  } = {},
): Promise<{ products: NativeCatalogProduct[]; total: number }> {
  const segment = options.segment ?? "all";
  const limit = Math.max(1, Math.min(100, Math.floor(options.limit ?? 24)));
  const offset = Math.max(0, Math.floor(options.offset ?? 0));

  if (fixtureMode()) {
    let rows = fixtureProducts.slice();
    if (options.categorySlug) rows = rows.filter((row) => row.category === options.categorySlug);
    if (segment === "best-seller")
      rows = rows.slice(0, 4).map((row) => ({ ...row, badge: "best-seller" as const }));
    if (segment === "new")
      rows = rows
        .slice()
        .reverse()
        .map((row) => ({ ...row, badge: "new" as const }));
    if (segment === "recommended") rows = rows.slice(2);
    if (segment === "trending")
      rows = rows.slice(1, 6).map((row) => ({ ...row, badge: "trending" as const }));
    const total = rows.length;
    return { products: rows.slice(offset, offset + limit), total };
  }

  let categoryId: string | undefined;
  if (options.categorySlug) {
    const categories = await restRows<{ id: number }>("commerce_categories", {
      select: "id",
      slug: `eq.${options.categorySlug}`,
      is_active: "eq.true",
      limit: "1",
    });
    if (!categories[0]) return { products: [], total: 0 };
    categoryId = String(categories[0].id);
  }

  const params: Record<string, string> = {
    select:
      "id,sku,slug,title_ar,title_en,brand_name,price,compare_at_price,primary_image_url,gallery_urls,rating_average,review_count,badge,free_shipping,fast_delivery,stock_quantity,requires_shipping,currency_code,description_ar,description_en",
    is_active: "eq.true",
    status: "eq.active",
    order: segment === "new" ? "created_at.desc,id.desc" : "merchandising_rank.desc,id.desc",
    limit: String(limit),
    offset: String(offset),
  };
  if (categoryId) params.category_id = `eq.${categoryId}`;
  if (segment === "best-seller") params.is_best_seller = "eq.true";
  if (segment === "new") params.is_new_arrival = "eq.true";
  if (segment === "recommended") params.is_recommended = "eq.true";
  if (segment === "trending") params.is_trending = "eq.true";

  const rows = await restRows<ProductRow>("commerce_products", params);
  return { products: rows.map(mapProduct), total: offset + rows.length };
}

/**
 * Search the published catalog at the database boundary, independently of
 * storefront pagination. Filter syntax is built only from Unicode letters and
 * digits so user input cannot add PostgREST operators.
 */
export async function searchNativeProducts(
  query: string,
  options: { maxPrice?: number } = {},
): Promise<NativeCatalogProduct[]> {
  const maxPrice = options.maxPrice;
  const hasBudget = typeof maxPrice === "number" && Number.isFinite(maxPrice) && maxPrice > 0;
  const normalized = query
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[٠-٩۰-۹]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹".indexOf(digit) % 10))
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  const terms = normalized
    .split(/\s+/)
    .filter(
      (term) =>
        (term.length >= 2 || /^\p{N}+$/u.test(term)) &&
        !(hasBudget && /^\p{N}+$/u.test(term)) &&
        !new Set([
          "budget",
          "under",
          "below",
          "compare",
          "versus",
          "find",
          "search",
          "show",
          "looking",
          "for",
          "what",
          "the",
          "with",
          "ابحث",
          "اريد",
          "أريد",
          "عن",
          "ميزانية",
          "بميزانية",
          "ألف",
          "الف",
          "thousand",
          "اقل",
          "أقل",
          "تحت",
          "قارن",
          "مقارنة",
          "منتجات",
          "products",
          "product",
          "not",
          "منتج",
        ]).has(term),
    )
    .slice(0, 4);
  if (!terms.length && !hasBudget) return [];
  if (fixtureMode()) {
    const candidates = fixtureProducts.filter((product) => {
      if (hasBudget && product.price > maxPrice!) return false;
      if (!terms.length) return true;
      const text = [
        product.title_ar,
        product.title_en,
        product.brand_name,
        product.description_ar,
        product.description_en,
      ]
        .join(" ")
        .toLocaleLowerCase();
      return terms.some((term) => text.includes(term));
    });
    const exact = candidates.filter((product) =>
      [product.title_ar, product.title_en, product.slug, product.brand_name].some(
        (value) => value?.toLocaleLowerCase() === normalized,
      ),
    );
    if (exact.length) return exact;
    const specific = candidates.filter((product) => {
      const text = [product.title_ar, product.title_en, product.slug, product.brand_name]
        .join(" ")
        .toLocaleLowerCase();
      return terms.every((term) => text.includes(term));
    });
    return specific.length ? specific : candidates;
  }

  const fields = [
    "title_ar",
    "title_en",
    "brand_name",
    "description_ar",
    "description_en",
    "sku",
    "slug",
  ];
  const clauses = terms.flatMap((term) => fields.map((field) => `${field}.ilike.*${term}*`));
  const params = {
    select:
      "id,sku,slug,title_ar,title_en,brand_name,price,compare_at_price,primary_image_url,gallery_urls,rating_average,review_count,badge,free_shipping,fast_delivery,stock_quantity,requires_shipping,currency_code,description_ar,description_en",
    is_active: "eq.true",
    status: "eq.active",
    ...(hasBudget ? { price: `lte.${maxPrice}` } : {}),
    order: hasBudget
      ? "price.asc,merchandising_rank.desc,id.desc"
      : "merchandising_rank.desc,id.desc",
    limit: "100",
  };
  // Exact public identifiers and narrow intersections run over the whole table
  // before bounded fuzzy results. A common word must not hide a specific item
  // behind the first 100 merchandising results.
  if (terms.length && !hasBudget) {
    const exact = await restRows<ProductRow>("commerce_products", {
      ...params,
      or: `(${["title_ar", "title_en", "sku", "slug", "brand_name"].map((field) => `${field}.ilike.${normalized}`).join(",")})`,
      limit: "20",
    });
    if (exact.length) return exact.map(mapProduct);
  }
  const rows = await restRows<ProductRow>("commerce_products", {
    ...params,
    ...(terms.length
      ? {
          and: `(${terms.map((term) => `or(${fields.map((field) => `${field}.ilike.*${term}*`).join(",")})`).join(",")})`,
        }
      : {}),
  });
  if (!rows.length && terms.length > 1) {
    const alternatives = await restRows<ProductRow>("commerce_products", {
      ...params,
      or: `(${clauses.join(",")})`,
    });
    return alternatives.map(mapProduct);
  }
  return rows.map(mapProduct);
}

export async function findNativeProductBySlug(slug: string): Promise<NativeCatalogProduct | null> {
  if (fixtureMode()) return fixtureProducts.find((product) => product.slug === slug) ?? null;
  const rows = await restRows<ProductRow>("commerce_products", {
    select:
      "id,sku,slug,title_ar,title_en,brand_name,price,compare_at_price,primary_image_url,gallery_urls,rating_average,review_count,badge,free_shipping,fast_delivery,stock_quantity,requires_shipping,currency_code,description_ar,description_en",
    slug: `eq.${slug}`,
    is_active: "eq.true",
    status: "eq.active",
    limit: "1",
  });
  return rows[0] ? mapProduct(rows[0]) : null;
}

/** The caller must pass a user ID verified at the authenticated server boundary. */
export async function listNativeCustomerOrders(customerId: string): Promise<NativeCustomerOrder[]> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(customerId))
    throw new Error("Invalid customer identity.");
  if (fixtureMode()) return [];
  const rows = await restRows<CustomerOrderRow>("commerce_orders", {
    select: "order_number,status,payment_status,total,currency_code,created_at",
    customer_id: `eq.${customerId}`,
    order: "created_at.desc",
    limit: "50",
  });
  return rows.map(mapCustomerOrder);
}

export async function findNativeCustomerOrder(
  customerId: string,
  orderNumber: number,
): Promise<NativeCustomerOrder | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(customerId))
    throw new Error("Invalid customer identity.");
  if (!Number.isSafeInteger(orderNumber) || orderNumber <= 0) return null;
  if (fixtureMode()) return null;
  const rows = await restRows<CustomerOrderRow>("commerce_orders", {
    select: "order_number,status,payment_status,total,currency_code,created_at",
    customer_id: `eq.${customerId}`,
    order_number: `eq.${orderNumber}`,
    limit: "1",
  });
  return rows[0] ? mapCustomerOrder(rows[0]) : null;
}

function fixtureCart(token: string): Map<number, number> {
  const current = fixtureCarts.get(token);
  if (current) return current;
  const created = new Map<number, number>();
  fixtureCarts.set(token, created);
  return created;
}

async function nativeCartRow(token: string): Promise<CartRow> {
  const hash = tokenHash(token);
  await rpc<string>("garhy_commerce_ensure_cart", {
    p_token_hash: hash,
    p_currency_code: commerceCurrency(),
  });
  const rows = await restRows<CartRow>("commerce_carts", {
    select: "id,currency_code,shipping_address,selected_shipping_rate_id",
    token_hash: `eq.${hash}`,
    status: "eq.active",
    limit: "1",
  });
  if (!rows[0]) throw new Error("GARHY cart could not be created.");
  return rows[0];
}

async function buildNativeCartSnapshot(token: string): Promise<NativeCartSnapshot> {
  if (fixtureMode()) {
    const cart = fixtureCart(token);
    const lines: NativeCartLine[] = [...cart.entries()].flatMap(([productId, quantity]) => {
      const product = fixtureProducts.find((candidate) => Number(candidate.id) === productId);
      if (!product) return [];
      return [
        {
          key: `fixture-line-${productId}`,
          productId: product.id,
          quantity,
          name: product.title_en,
          slug: product.slug,
          permalink: `/product/${product.slug}`,
          image: { src: product.image_url, alt: product.title_en },
          price: product.price,
          regularPrice: product.compare_at_price,
        },
      ];
    });
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const needsShipping = lines.length > 0;
    const hasAddress = Boolean(fixtureAddresses.get(token)?.shipping.country);
    const selected = fixtureShipping.get(token) === "1";
    const shippingRates: NativeShippingRate[] = hasAddress
      ? [
          {
            packageId: 0,
            rateId: "1",
            name: "GARHY QA shipping",
            description: "Preview-only shipping fixture",
            deliveryTime: "QA only",
            price: 0,
            selected,
            currencyCode: commerceCurrency(),
            currencySymbol: commerceCurrency(),
          },
        ]
      : [];
    return {
      cartToken: token,
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal,
      shippingTotal: selected ? 0 : 0,
      total: subtotal,
      currencyCode: commerceCurrency(),
      currencySymbol: commerceCurrency(),
      needsShipping,
      hasCalculatedShipping: hasAddress,
      shippingRates,
      paymentMethods: ["cod"],
    };
  }

  const cart = await nativeCartRow(token);
  const items = await restRows<CartItemRow>("commerce_cart_items", {
    select: "id,cart_id,product_id,quantity",
    cart_id: `eq.${cart.id}`,
    order: "created_at.asc",
    limit: "500",
  });

  const productIds = [...new Set(items.map((item) => item.product_id))];
  const products = productIds.length
    ? await restRows<ProductRow>("commerce_products", {
        select:
          "id,sku,slug,title_ar,title_en,brand_name,price,compare_at_price,primary_image_url,gallery_urls,rating_average,review_count,badge,free_shipping,fast_delivery,stock_quantity,requires_shipping,currency_code,description_ar,description_en",
        id: `in.(${productIds.join(",")})`,
        limit: String(productIds.length),
      })
    : [];
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: NativeCartLine[] = items.flatMap((item) => {
    const product = byId.get(item.product_id);
    if (!product) return [];
    const price = Number(product.price);
    const regular = product.compare_at_price === null ? null : Number(product.compare_at_price);
    return [
      {
        key: item.id,
        productId: String(product.id),
        quantity: item.quantity,
        name: product.title_en,
        slug: product.slug,
        permalink: `/product/${product.slug}`,
        image: { src: product.primary_image_url || "", alt: product.title_en },
        price,
        regularPrice: regular !== null && regular > price ? regular : null,
      },
    ];
  });

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const needsShipping = items.some((item) => byId.get(item.product_id)?.requires_shipping === true);
  const country = String(cart.shipping_address?.country ?? "")
    .trim()
    .toUpperCase();
  const shippingRows =
    needsShipping && /^[A-Z]{2}$/.test(country)
      ? await restRows<ShippingRateRow>("commerce_shipping_rates", {
          select:
            "id,country_code,name_ar,name_en,description_ar,description_en,delivery_time_ar,delivery_time_en,price,currency_code,is_active",
          country_code: `eq.${country}`,
          currency_code: `eq.${cart.currency_code}`,
          is_active: "eq.true",
          order: "display_order.asc,id.asc",
          limit: "100",
        })
      : [];
  const shippingRates = shippingRows.map<NativeShippingRate>((rate) => ({
    packageId: 0,
    rateId: String(rate.id),
    name: rate.name_en,
    description: rate.description_en,
    deliveryTime: rate.delivery_time_en,
    price: Number(rate.price),
    selected: cart.selected_shipping_rate_id === rate.id,
    currencyCode: rate.currency_code,
    currencySymbol: rate.currency_code,
  }));
  const selected = shippingRates.find((rate) => rate.selected);
  const shippingTotal = selected?.price ?? 0;
  const paymentMethods = await listNativePaymentMethods();

  return {
    cartToken: token,
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    shippingTotal,
    total: subtotal + shippingTotal,
    currencyCode: cart.currency_code,
    currencySymbol: cart.currency_code,
    needsShipping,
    hasCalculatedShipping: /^[A-Z]{2}$/.test(country),
    shippingRates,
    paymentMethods: paymentMethods.map((method) => method.id),
  };
}

export async function getNativeCart(cartToken?: string): Promise<NativeCartSnapshot> {
  const token = normalizeToken(cartToken);
  return buildNativeCartSnapshot(token);
}

export async function addNativeCartItem(input: {
  cartToken: string;
  productId: number;
  quantity: number;
}): Promise<NativeCartSnapshot> {
  const token = normalizeToken(input.cartToken);
  if (fixtureMode()) {
    const product = fixtureProducts.find((candidate) => Number(candidate.id) === input.productId);
    if (!product) throw new Error("Product unavailable.");
    const cart = fixtureCart(token);
    const next = (cart.get(input.productId) ?? 0) + input.quantity;
    if (next > product.stock) throw new Error("Insufficient stock.");
    cart.set(input.productId, next);
    return buildNativeCartSnapshot(token);
  }
  await rpc<string>("garhy_commerce_add_item", {
    p_token_hash: tokenHash(token),
    p_product_id: input.productId,
    p_quantity: input.quantity,
    p_currency_code: commerceCurrency(),
  });
  return buildNativeCartSnapshot(token);
}

export async function updateNativeCartItem(input: {
  cartToken: string;
  key: string;
  quantity: number;
}): Promise<NativeCartSnapshot> {
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 9999)
    throw new Error("Invalid cart quantity.");
  const token = normalizeToken(input.cartToken);
  if (fixtureMode()) {
    const productId = Number(input.key.replace(/^fixture-line-/, ""));
    const cart = fixtureCart(token);
    const product = fixtureProducts.find((candidate) => Number(candidate.id) === productId);
    if (!product || !cart.has(productId)) throw new Error("Cart line not found.");
    if (input.quantity <= 0) cart.delete(productId);
    else if (input.quantity > product.stock) throw new Error("Insufficient stock.");
    else cart.set(productId, input.quantity);
    return buildNativeCartSnapshot(token);
  }
  await rpc<string>("garhy_commerce_update_item", {
    p_token_hash: tokenHash(token),
    p_line_id: input.key,
    p_quantity: input.quantity,
  });
  return buildNativeCartSnapshot(token);
}

export async function removeNativeCartItem(input: {
  cartToken: string;
  key: string;
}): Promise<NativeCartSnapshot> {
  const token = normalizeToken(input.cartToken);
  if (fixtureMode()) {
    fixtureCart(token).delete(Number(input.key.replace(/^fixture-line-/, "")));
    return buildNativeCartSnapshot(token);
  }
  await rpc<string>("garhy_commerce_remove_item", {
    p_token_hash: tokenHash(token),
    p_line_id: input.key,
  });
  return buildNativeCartSnapshot(token);
}

export async function clearNativeCart(cartToken: string): Promise<NativeCartSnapshot> {
  const token = normalizeToken(cartToken);
  if (fixtureMode()) {
    fixtureCart(token).clear();
    return buildNativeCartSnapshot(token);
  }
  await rpc<string>("garhy_commerce_clear_cart", {
    p_token_hash: tokenHash(token),
  });
  return buildNativeCartSnapshot(token);
}

export async function updateNativeCartCustomer(input: {
  cartToken: string;
  billingAddress: NativeAddress;
  shippingAddress: NativeAddress;
}): Promise<NativeCartSnapshot> {
  const token = normalizeToken(input.cartToken);
  if (fixtureMode()) {
    fixtureAddresses.set(token, {
      billing: input.billingAddress,
      shipping: input.shippingAddress,
    });
    fixtureShipping.delete(token);
    return buildNativeCartSnapshot(token);
  }
  await rpc<string>("garhy_commerce_update_addresses", {
    p_token_hash: tokenHash(token),
    p_billing_address: input.billingAddress,
    p_shipping_address: input.shippingAddress,
  });
  return buildNativeCartSnapshot(token);
}

export async function selectNativeShippingRate(input: {
  cartToken: string;
  rateId: string;
}): Promise<NativeCartSnapshot> {
  const token = normalizeToken(input.cartToken);
  if (fixtureMode()) {
    if (input.rateId !== "1" || !fixtureAddresses.get(token)?.shipping.country) {
      throw new Error("Shipping rate unavailable.");
    }
    fixtureShipping.set(token, input.rateId);
    return buildNativeCartSnapshot(token);
  }
  const rateId = Number(input.rateId);
  if (!Number.isInteger(rateId) || rateId <= 0) throw new Error("Invalid shipping rate.");
  await rpc<string>("garhy_commerce_select_shipping_rate", {
    p_token_hash: tokenHash(token),
    p_rate_id: rateId,
  });
  return buildNativeCartSnapshot(token);
}

export async function listNativePaymentMethods(): Promise<NativePaymentMethod[]> {
  if (fixtureMode()) {
    return [
      {
        id: "cod",
        title: "Cash on delivery — QA",
        description: "Preview-only payment fixture.",
        requiresFields: false,
        headlessSupported: true,
      },
    ];
  }
  const rows = await restRows<PaymentMethodRow>("commerce_payment_methods", {
    select:
      "id,title_ar,title_en,description_ar,description_en,requires_fields,headless_supported,is_active",
    is_active: "eq.true",
    order: "display_order.asc,id.asc",
    limit: "100",
  });
  return rows.map((row) => ({
    id: row.id,
    title: row.title_en,
    description: row.description_en,
    requiresFields: row.requires_fields,
    headlessSupported: row.headless_supported,
  }));
}

export async function checkoutNativeCart(input: {
  cartToken: string;
  billingAddress: NativeAddress & { email: string };
  shippingAddress: NativeAddress;
  paymentMethod: string;
  customerNote: string;
  customerId?: string | null;
}): Promise<NativeCheckoutResult> {
  const token = normalizeToken(input.cartToken);
  if (fixtureMode()) {
    const snapshot = await buildNativeCartSnapshot(token);
    if (!snapshot.lines.length) throw new Error("Cart is empty.");
    if (snapshot.needsShipping && !fixtureShipping.get(token))
      throw new Error("Shipping rate is required.");
    if (input.paymentMethod !== "cod") throw new Error("Payment method unavailable.");
    fixtureCarts.set(token, new Map());
    fixtureOrderSequence += 1;
    return {
      orderId: fixtureOrderSequence,
      orderKey: `qa-${randomBytes(8).toString("hex")}`,
      status: "pending",
      paymentStatus: "pending",
      redirectUrl: "",
    };
  }

  const result = await rpc<{
    order_id: number;
    order_key: string;
    status: string;
    payment_status: string;
    redirect_url: string;
  }>("garhy_commerce_checkout", {
    p_token_hash: tokenHash(token),
    p_billing_address: input.billingAddress,
    p_shipping_address: input.shippingAddress,
    p_payment_method_id: input.paymentMethod,
    p_customer_note: input.customerNote,
    p_customer_id: input.customerId ?? null,
  });

  if (!Number.isInteger(Number(result.order_id)) || !result.order_key) {
    throw new Error("GARHY Commerce returned an invalid checkout response.");
  }
  return {
    orderId: Number(result.order_id),
    orderKey: result.order_key,
    status: result.status,
    paymentStatus: result.payment_status,
    redirectUrl: result.redirect_url || "",
  };
}
