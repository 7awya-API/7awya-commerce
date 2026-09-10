import { adminSelect } from "./admin.server";

/**
 * Server-only GARHY Commerce administrator authority.
 *
 * commerce_admins is intentionally not readable from browser roles. The
 * existing privileged PostgREST helper performs the lookup only after the
 * request has been authenticated by requireSupabaseAuth.
 */
export async function userHasCommerceAdminRole(userId: string): Promise<boolean> {
  const rows = await adminSelect<{ user_id: string }>("commerce_admins", {
    select: "user_id",
    user_id: `eq.${userId}`,
    is_active: "eq.true",
    limit: "1",
  });
  return rows.length > 0;
}
