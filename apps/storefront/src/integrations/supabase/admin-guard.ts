import { createMiddleware } from "@tanstack/react-start";

import { requireSupabaseAuth } from "./auth-middleware";
import { userHasCommerceAdminRole } from "./commerce-admin-auth.server";
import { adminFunctionRateLimit } from "@/lib/rate-limit";
import { logWarn } from "@/lib/observability";

/**
 * Function middleware that authorizes admin-only server functions. Chains:
 *   1. rate limiting (per client IP),
 *   2. bearer-token authentication,
 *   3. server-only native commerce admin-role check.
 */
export const requireAdmin = createMiddleware({ type: "function" })
  .middleware([adminFunctionRateLimit, requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const isAdmin = await userHasCommerceAdminRole(context.userId);
    if (!isAdmin) {
      logWarn("authz.admin.forbidden", { userId: context.userId });
      throw new Error("Forbidden: commerce admin role required");
    }
    return next();
  });
