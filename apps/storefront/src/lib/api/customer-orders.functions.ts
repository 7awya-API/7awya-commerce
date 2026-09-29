import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createRateLimit } from "@/lib/rate-limit";
import type { NativeCustomerOrder } from "@/lib/commerce/native-commerce.server";

const orderReadLimit = createRateLimit({
  name: "customer-orders",
  limit: 60,
  windowMs: 60_000,
});

export const listCustomerOrders = createServerFn({ method: "GET" })
  .middleware([orderReadLimit, requireSupabaseAuth])
  .handler(async ({ context }): Promise<NativeCustomerOrder[]> => {
    const commerce = await import("@/lib/commerce/native-commerce.server");
    return commerce.listNativeCustomerOrders(context.userId);
  });

export const getCustomerOrder = createServerFn({ method: "GET" })
  .middleware([orderReadLimit, requireSupabaseAuth])
  .validator(z.object({ orderNumber: z.number().int().positive().safe() }))
  .handler(
    async ({
      data,
      context,
    }): Promise<{ order: NativeCustomerOrder | null }> => {
      const commerce = await import("@/lib/commerce/native-commerce.server");
      return {
        order: await commerce.findNativeCustomerOrder(
          context.userId,
          data.orderNumber,
        ),
      };
    },
  );
