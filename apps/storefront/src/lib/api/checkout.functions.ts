import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const addressSchema = z.object({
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
});

const billingAddressSchema = addressSchema.extend({
  email: z.string().email().max(254),
});

const paymentDataValueSchema = z.union([z.string(), z.boolean(), z.number()]);
const paymentDataSchema = z
  .array(
    z.object({
      key: z.string().min(1).max(200),
      value: paymentDataValueSchema,
    }),
  )
  .max(100)
  .default([]);

export type CheckoutResult = {
  orderId: number;
  orderKey: string;
  status: string;
  paymentStatus: string;
  redirectUrl: string;
};

type WooCheckoutResponse = {
  order_id: number;
  order_key: string;
  status: string;
  payment_result?: {
    payment_status?: string;
    redirect_url?: string;
  } | null;
};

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

function safeCheckoutError(status: number, body: string): Error {
  try {
    const parsed = JSON.parse(body) as { message?: string; code?: string };
    const message = parsed.message?.trim();
    if (message) return new Error(message);
  } catch {
    // Do not leak arbitrary upstream HTML or infrastructure details.
  }
  return new Error(`WooCommerce checkout failed with status ${status}.`);
}

export const processStoreCheckout = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      billingAddress: billingAddressSchema,
      shippingAddress: addressSchema,
      paymentMethod: z.string().min(1).max(120),
      paymentData: paymentDataSchema,
      customerNote: z.string().max(1000).default(""),
    }),
  )
  .handler(async ({ data }): Promise<CheckoutResult> => {
    const base = resolveStoreApiBase();
    const response = await fetch(`${base}/checkout`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Cart-Token": data.cartToken,
      },
      cache: "no-store",
      body: JSON.stringify({
        billing_address: data.billingAddress,
        shipping_address: data.shippingAddress,
        customer_note: data.customerNote,
        payment_method: data.paymentMethod,
        payment_data: data.paymentData,
      }),
    });

    const body = await response.text();
    if (!response.ok) throw safeCheckoutError(response.status, body);

    const checkout = JSON.parse(body) as WooCheckoutResponse;
    if (!Number.isInteger(checkout.order_id) || !checkout.order_key) {
      throw new Error("WooCommerce returned an invalid checkout response.");
    }

    return {
      orderId: checkout.order_id,
      orderKey: checkout.order_key,
      status: checkout.status,
      paymentStatus: checkout.payment_result?.payment_status ?? "",
      redirectUrl: checkout.payment_result?.redirect_url ?? "",
    };
  });
