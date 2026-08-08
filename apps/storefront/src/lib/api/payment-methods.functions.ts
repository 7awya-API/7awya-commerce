import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type StorePaymentMethod = {
  id: string;
  title: string;
  description: string;
  requiresFields: boolean;
  headlessSupported: boolean;
};

const paymentMethodSchema = z.object({
  id: z.string().min(1).max(120),
  title: z.string().max(300),
  description: z.string().max(2000),
  requires_fields: z.boolean().default(false),
  headless_supported: z.boolean().default(false),
});

function resolvePaymentMethodsEndpoint(): string {
  const explicit = process.env.GT_WORDPRESS_API_BASE?.trim();
  const origin = process.env.GT_WORDPRESS_ORIGIN?.trim();
  const raw = explicit
    ? `${explicit.replace(/\/$/, "")}/gt-marketplace/v1/payment-methods`
    : origin
      ? `${origin.replace(/\/$/, "")}/wp-json/gt-marketplace/v1/payment-methods`
      : "";

  if (!raw) throw new Error("WordPress API origin is not configured.");

  const url = new URL(raw);
  const localDevelopmentHost =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1" ||
    url.hostname.endsWith(".test");

  if (url.protocol !== "https:" && !(url.protocol === "http:" && localDevelopmentHost)) {
    throw new Error("WordPress API must use HTTPS outside local development.");
  }

  return url.toString();
}

export const getStorePaymentMethods = createServerFn({ method: "GET" }).handler(
  async (): Promise<StorePaymentMethod[]> => {
    let endpoint: string;
    try {
      endpoint = resolvePaymentMethodsEndpoint();
    } catch (error) {
      console.error("[checkout] Payment method endpoint is not configured:", error);
      return [];
    }

    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!response.ok) {
        console.error(`[checkout] Payment method discovery failed with ${response.status}.`);
        return [];
      }

      const parsed = z.array(paymentMethodSchema).safeParse(await response.json());
      if (!parsed.success) {
        console.error("[checkout] WordPress returned an invalid payment-method payload.");
        return [];
      }

      return parsed.data.map((method) => ({
        id: method.id,
        title: method.title,
        description: method.description,
        // Existing checkout UI disables methods that require an adapter. Treat
        // any gateway without an explicit reviewed headless opt-in the same way.
        requiresFields: method.requires_fields || !method.headless_supported,
        headlessSupported: method.headless_supported,
      }));
    } catch (error) {
      console.error("[checkout] Payment method discovery request failed:", error);
      return [];
    }
  },
);
