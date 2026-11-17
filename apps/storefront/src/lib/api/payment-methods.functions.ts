import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type StorePaymentMethod = {
  id: string;
  title: string;
  description: string;
  requiresFields: boolean;
  headlessSupported: boolean;
};

export const getStorePaymentMethods = createServerFn({ method: "GET" })
  .validator(z.object({ locale: z.enum(["ar", "en"]).default("ar") }).default({ locale: "ar" }))
  .handler(async ({ data }): Promise<StorePaymentMethod[]> => {
    const commerce = await import("@/lib/commerce/native-commerce.server");
    return commerce.listNativePaymentMethods(data.locale);
  });
