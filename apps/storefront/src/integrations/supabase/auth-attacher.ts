import { createMiddleware } from "@tanstack/react-start";
import { isSupabaseConfigured, supabase } from "./client";

/**
 * Attach a Supabase bearer token to server-function RPCs when authentication is
 * configured and a valid local session exists.
 *
 * This middleware is global because authenticated server functions need the
 * bearer token. Public WooCommerce server functions must not depend on Supabase,
 * so missing/misbehaving auth configuration is treated as an anonymous request.
 * Protected server middleware still validates the bearer token and therefore
 * remains fail-closed.
 */
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    if (!isSupabaseConfigured()) {
      return next({ headers: {} });
    }

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      return next({
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch (error) {
      console.warn("[Supabase] Unable to attach auth session; continuing anonymously.", error);
      return next({ headers: {} });
    }
  },
);
