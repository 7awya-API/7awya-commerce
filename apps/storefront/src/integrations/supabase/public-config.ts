/**
 * Browser-public Supabase configuration for the consolidated GARHY TECH PLATFORM
 * project. Supabase publishable keys are intentionally safe to ship to a
 * browser; authorization remains enforced by Auth and Postgres RLS.
 *
 * Deployment environment variables may override these values for an isolated
 * Preview, but the production authentication route must not become unusable
 * merely because a build system failed to expose a VITE_ variable.
 */
export const GT_SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://zuvcvsrmrhgybgwkuvfo.supabase.co";
export const GT_SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_tNKTFQpUSSB6VOCvMvSayQ_us7c48SI";
