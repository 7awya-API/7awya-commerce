const GARHY_PRODUCTION_SUPABASE_HOST = "zuvcvsrmrhgybgwkuvfo.supabase.co";

/**
 * Preview deployments must never use the shared Production Supabase project,
 * even if an old Vercel environment variable is accidentally inherited.
 */
export function assertPreviewSupabaseUrlIsIsolated(
  rawUrl: string,
  vercelEnv: string | undefined,
): string {
  const value = rawUrl.trim();
  if (!value) return value;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Invalid Supabase URL configuration.");
  }

  if (
    vercelEnv === "preview" &&
    parsed.hostname.toLowerCase() === GARHY_PRODUCTION_SUPABASE_HOST
  ) {
    throw new Error("Preview Supabase isolation violation.");
  }

  return value;
}
