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

const customerAddressSchema = z.object({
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
  email: z.string().trim().email().max(254).optional(),
});

const cartTokenSchema = z.string().min(1).max(4096).optional();

async function service() {
  return import("@/lib/commerce/native-commerce.server");
}

export const getStoreCart = createServerFn({ method: "GET" })
  .validator(z.object({ cartToken: cartTokenSchema }))
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const commerce = await service();
    return commerce.getNativeCart(data.cartToken);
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
    const commerce = await service();
    return commerce.addNativeCartItem(data);
  });

export const removeStoreCartItem = createServerFn({ method: "POST" })
  .validator(
    z.object({
      cartToken: z.string().min(1).max(4096),
      key: z.string().min(1).max(128),
    }),
  )
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const commerce = await service();
    return commerce.removeNativeCartItem(data);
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
    const commerce = await service();
    return commerce.updateNativeCartItem(data);
  });

export const clearStoreCart = createServerFn({ method: "POST" })
  .validator(z.object({ cartToken: z.string().min(1).max(4096) }))
  .handler(async ({ data }): Promise<StoreCartSnapshot> => {
    const commerce = await service();
    return commerce.clearNativeCart(data.cartToken);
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
    const commerce = await service();
    return commerce.updateNativeCartCustomer(data);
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
    const commerce = await service();
    return commerce.selectNativeShippingRate({
      cartToken: data.cartToken,
      rateId: data.rateId,
    });
  });
