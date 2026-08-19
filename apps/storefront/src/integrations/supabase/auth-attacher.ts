import { createMiddleware } from "@tanstack/react-start";

/**
 * Attach a Supabase bearer token to server-function RPCs when authentication is
 * configured and a valid local session exists.
 *
 * This middleware is global because authenticated server functions need the
 * bearer token. Public WooCommerce server functions must not depend on Supabase,
 * so missing/misbehaving auth configuration is treated as an anonymous request.
 * Protected server middleware still validates the bearer token and therefore
 * remains fail-closed.
 *
 * Supabase is intentionally imported inside the client middleware. A static
 * import here makes the auth SDK part of every public storefront bootstrap even
 * when no authenticated RPC is made.
 */
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    try {
      const { isSupabaseConfigured, supabase } = await import("./client");

      if (!isSupabaseConfigured()) {
        return next({ headers: {} });
      }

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
