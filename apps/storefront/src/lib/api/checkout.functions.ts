import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { checkoutRateLimit } from "@/lib/rate-limit";

import {
  GT_SUPABASE_PUBLISHABLE_KEY,
  GT_SUPABASE_URL,
} from "@/integrations/supabase/public-config";

const addressSchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().max(100).default(""),
  company: z.string().trim().max(200).default(""),
  address_1: z.string().trim().min(1).max(300),
  address_2: z.string().trim().max(300).default(""),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().max(120).default(""),
  postcode: z.string().trim().max(40).default(""),
  country: z
    .string()
    .trim()
    .length(2)
    .transform((value) => value.toUpperCase()),
  phone: z.string().trim().max(40).default(""),
});

const billingAddressSchema = addressSchema.extend({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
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

async function optionalAuthenticatedUserId(): Promise<string | null> {
  const request = getRequest();
  const authorization = request?.headers.get("authorization")?.trim() || "";
  if (!authorization) return null;
  if (!authorization.startsWith("Bearer ")) {
    throw new Error("Unauthorized checkout session.");
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token || token.length > 8192) {
    throw new Error("Unauthorized checkout session.");
  }

  const supabaseUrl = process.env.SUPABASE_URL || GT_SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || GT_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    throw new Error("Authenticated checkout is temporarily unavailable.");
  }

  const client = createClient(supabaseUrl, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error } = await client.auth.getClaims(token);
  const userId = data?.claims?.sub;
  if (error || typeof userId !== "string" || !userId) {
    throw new Error("Unauthorized checkout session.");
  }
  return userId;
}

export const processStoreCheckout = createServerFn({ method: "POST" })
  .middleware([checkoutRateLimit])
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      billingAddress: billingAddressSchema,
      shippingAddress: addressSchema,
      paymentMethod: z.string().trim().min(1).max(120),
      paymentData: paymentDataSchema,
      customerNote: z.string().trim().max(1000).default(""),
      locale: z.enum(["ar", "en"]).default("ar"),
    }),
  )
  .handler(async ({ data }): Promise<CheckoutResult> => {
    // GARHY-native payment adapters are deliberately explicit. The current
    // backend accepts only methods marked headless_supported and not requiring
    // unimplemented provider-specific browser fields.
    if (data.paymentData.length > 0) {
      throw new Error("This payment method requires a GARHY payment adapter that is not enabled.");
    }

    const [commerce, customerId] = await Promise.all([
      import("@/lib/commerce/native-commerce.server"),
      optionalAuthenticatedUserId(),
    ]);

    const result = await commerce.checkoutNativeCart({
      cartToken: data.cartToken,
      billingAddress: data.billingAddress,
      shippingAddress: data.shippingAddress,
      paymentMethod: data.paymentMethod,
      customerNote: data.customerNote,
      customerId,
    });

    // Confirmation is best-effort and never blocks or fails a placed order.
    const { sendOrderConfirmation } = await import("@/lib/commerce/order-notifications.server");
    await sendOrderConfirmation({
      order: result,
      email: data.billingAddress.email,
      customerName: `${data.billingAddress.first_name} ${data.billingAddress.last_name}`.trim(),
      locale: data.locale,
    });

    return result;
  });
