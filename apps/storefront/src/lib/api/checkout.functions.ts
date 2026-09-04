import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const addressSchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().max(100).default(""),
  company: z.string().trim().max(200).default(""),
  address_1: z.string().trim().min(1).max(300),
  address_2: z.string().trim().max(300).default(""),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().max(120).default(""),
  postcode: z.string().trim().max(40).default(""),
  country: z.string().trim().length(2).transform((value) => value.toUpperCase()),
  phone: z.string().trim().max(40).default(""),
});

const billingAddressSchema = addressSchema.extend({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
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

export const processStoreCheckout = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      billingAddress: billingAddressSchema,
      shippingAddress: addressSchema,
      paymentMethod: z.string().trim().min(1).max(120),
      paymentData: paymentDataSchema,
      customerNote: z.string().trim().max(1000).default(""),
    }),
  )
  .handler(async ({ data }): Promise<CheckoutResult> => {
    // GARHY-native payment adapters are deliberately explicit. The current
    // native backend only accepts methods marked headless_supported and not
    // requiring unimplemented browser fields. Never forward arbitrary payment
    // data until a reviewed GARHY adapter owns that contract.
    if (data.paymentData.length > 0) {
      throw new Error("This payment method requires a GARHY payment adapter that is not enabled.");
    }

    const commerce = await import("@/lib/commerce/native-commerce.server");
    return commerce.checkoutNativeCart({
      cartToken: data.cartToken,
      billingAddress: data.billingAddress,
      shippingAddress: data.shippingAddress,
      paymentMethod: data.paymentMethod,
      customerNote: data.customerNote,
    });
  });
