import { createServerFn } from "@tanstack/react-start";

export type StorePaymentMethod = {
  id: string;
  title: string;
  description: string;
  requiresFields: boolean;
  headlessSupported: boolean;
};

export const getStorePaymentMethods = createServerFn({ method: "GET" }).handler(
  async (): Promise<StorePaymentMethod[]> => {
    const commerce = await import("@/lib/commerce/native-commerce.server");
    return commerce.listNativePaymentMethods();
  },
);
