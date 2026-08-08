import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type StoreCartImage = {
  src: string;
  alt: string;
};

export type StoreCartLine = {
  key: string;
  productId: string;
  quantity: number;
  name: string;
  slug: string;
  permalink: string;
  image: StoreCartImage;
  price: number;
  regularPrice: number | null;
};

export type StoreShippingRate = {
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

export type StoreCartSnapshot = {
  cartToken: string;
  lines: StoreCartLine[];
  count: number;
  subtotal: number;
  shippingTotal: number;
  total: number;
  currencyCode: string;
  currencySymbol: string;
  needsShipping: boolean;
  hasCalculatedShipping: boolean;
  shippingRates: StoreShippingRate[];
  paymentMethods: string[];
};

type WooMoney = {
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
};

type WooCartItem = {
  key: string;
  id: number;
  quantity: number;
  name: string;
  permalink: string;
  images?: Array<{ src: string; alt?: string }>;
  prices: WooMoney & {
    price: string;
    regular_price: string;
  };
};

type WooShippingRate = WooMoney & {
  rate_id: string;
  name: string;
  description?: string;
  delivery_time?: string;
  price: string;
  selected: boolean;
};

type WooShippingPackage = {
  package_id: number;
  shipping_rates?: WooShippingRate[];
};

type WooCart = {
  items: WooCartItem[];
  needs_shipping?: boolean;
  has_calculated_shipping?: boolean;
  shipping_rates?: WooShippingPackage[];
  payment_methods?: string[];
  totals: WooMoney & {
    total_items: string;
    total_shipping?: string;
    total_price?: string;
  };
};

type WooCartResult = {
  cart: WooCart;
  token: string;
};

const customerAddressSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().max(100).default(""),
  company: z.string().max(200).default(""),
  address_1: z.string().min(1).max(300),
  address_2: z.string().max(300).default(""),
  city: z.string().min(1).max(120),
  state: z.string().max(120).default(""),
  postcode: z.string().max(40).default(""),
  country: z.string().length(2),
  phone: z.string().max(40).default(""),
  email: z.string().email().max(254).optional(),
});

function resolveStoreApiBase(): string {
  const explicit = process.env.GT_WOOCOMMERCE_STORE_API_BASE?.trim();
  const wordpressOrigin = process.env.GT_WORDPRESS_ORIGIN?.trim();
  const raw =
    explicit ||
    (wordpressOrigin ? `${wordpressOrigin.replace(/\/$/, "")}/wp-json/wc/store/v1` : "");

  if (!raw) throw new Error("WooCommerce Store API is not configured.");

  const url = new URL(raw);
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

function fromMinorUnits(value: string | undefined, minorUnit: number): number {
  const number = Number(value ?? "0");
  if (!Number.isFinite(number)) return 0;
  return number / 10 ** Math.max(0, minorUnit);
}

function slugFromPermalink(permalink: string, productId: number): string {
  try {
    const segments = new URL(permalink).pathname.split("/").filter(Boolean);
    return segments.at(-1) || String(productId);
  } catch {
    return String(productId);
  }
}

function normalizeCart(cart: WooCart, token: string): StoreCartSnapshot {
  const currency = cart.totals;
  const minorUnit = currency.currency_minor_unit ?? 2;
  const shippingRates = (cart.shipping_rates ?? []).flatMap((shippingPackage) =>
    (shippingPackage.shipping_rates ?? []).map((rate) => ({
      packageId: shippingPackage.package_id,
      rateId: rate.rate_id,
      name: rate.name,
      description: rate.description ?? "",
      deliveryTime: rate.delivery_time ?? "",
      price: fromMinorUnits(rate.price, rate.currency_minor_unit ?? minorUnit),
      selected: Boolean(rate.selected),
      currencyCode: rate.currency_code || currency.currency_code,
      currencySymbol: rate.currency_symbol || currency.currency_symbol,
    })),
  );

  return {
    cartToken: token,
    lines: (cart.items ?? []).map((item) => {
      const itemMinorUnit = item.prices.currency_minor_unit ?? minorUnit;
      const price = fromMinorUnits(item.prices.price, itemMinorUnit);
      const regularPrice = fromMinorUnits(item.prices.regular_price, itemMinorUnit);
      return {
        key: item.key,
        productId: String(item.id),
        quantity: item.quantity,
        name: item.name,
        slug: slugFromPermalink(item.permalink, item.id),
        permalink: item.permalink,
        image: {
          src: item.images?.[0]?.src ?? "",
          alt: item.images?.[0]?.alt || item.name,
        },
        price,
        regularPrice: regularPrice > price ? regularPrice : null,
      };
    }),
    count: (cart.items ?? []).reduce((sum, item) => sum + item.quantity, 0),
    subtotal: fromMinorUnits(cart.totals.total_items, minorUnit),
    shippingTotal: fromMinorUnits(cart.totals.total_shipping, minorUnit),
    total: fromMinorUnits(cart.totals.total_price ?? cart.totals.total_items, minorUnit),
    currencyCode: currency.currency_code,
    currencySymbol: currency.currency_symbol,
    needsShipping: Boolean(cart.needs_shipping),
    hasCalculatedShipping: Boolean(cart.has_calculated_shipping),
    shippingRates,
    paymentMethods: Array.isArray(cart.payment_methods) ? cart.payment_methods : [],
  };
}

async function cartRequest(
  path: string,
  init: RequestInit,
  currentToken?: string,
): Promise<WooCartResult> {
  const base = resolveStoreApiBase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");
  if (currentToken) headers.set("Cart-Token", currentToken);

  const response = await fetch(`${base}/${path.replace(/^\//, "")}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const body = await response.text();
  if (!response.ok) {
    let message = `WooCommerce cart request failed with status ${response.status}.`;
    try {
      const parsed = JSON.parse(body) as { message?: string };
      if (parsed.message) message = parsed.message;
    } catch {
      // Keep the safe status-only error if Woo did not return JSON.
    }
    throw new Error(message);
  }

  const token = response.headers.get("cart-token") || currentToken || "";
  if (!token) throw new Error("WooCommerce did not return a Cart-Token.");

  return { cart: JSON.parse(body) as WooCart, token };
}

const cartTokenSchema = z.string().min(1).max(4096).optional();

export const getStoreCart = createServerFn({ method: "GET" })
  .validator(z.object({ cartToken: cartTokenSchema }))
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest("cart", { method: "GET" }, data.cartToken);
    return normalizeCart(result.cart, result.token);
  });

export const addStoreCartItem = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      productId: z.coerce.number().int().positive(),
      quantity: z.number().int().min(1).max(9999),
    }),
  )
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest(
      "cart/add-item",
      {
        method: "POST",
        body: JSON.stringify({ id: data.productId, quantity: data.quantity }),
      },
      data.cartToken,
    );
    return normalizeCart(result.cart, result.token);
  });

export const removeStoreCartItem = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      key: z.string().min(1).max(128),
    }),
  )
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest(
      "cart/remove-item",
      { method: "POST", body: JSON.stringify({ key: data.key }) },
      data.cartToken,
    );
    return normalizeCart(result.cart, result.token);
  });

export const updateStoreCartItem = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      key: z.string().min(1).max(128),
      quantity: z.number().int().min(1).max(9999),
    }),
  )
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest(
      "cart/update-item",
      { method: "POST", body: JSON.stringify({ key: data.key, quantity: data.quantity }) },
      data.cartToken,
    );
    return normalizeCart(result.cart, result.token);
  });

export const clearStoreCart = createServerFn({ method: "POST" })
  .validator(z.object({ cartToken: z.string().min(1).max(4096) }))
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest("cart/items", { method: "DELETE" }, data.cartToken);
    return normalizeCart(result.cart, result.token);
  });

export const updateStoreCustomer = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      billingAddress: customerAddressSchema,
      shippingAddress: customerAddressSchema,
    }),
  )
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest(
      "cart/update-customer",
      {
        method: "POST",
        body: JSON.stringify({
          billing_address: data.billingAddress,
          shipping_address: data.shippingAddress,
        }),
      },
      data.cartToken,
    );
    return normalizeCart(result.cart, result.token);
  });

export const selectStoreShippingRate = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      packageId: z.number().int().min(0),
      rateId: z.string().min(1).max(200),
    }),
  )
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const result = await cartRequest(
      "cart/select-shipping-rate",
      {
        method: "POST",
        body: JSON.stringify({ package_id: data.packageId, rate_id: data.rateId }),
      },
      data.cartToken,
    );
    return normalizeCart(result.cart, result.token);
  });
