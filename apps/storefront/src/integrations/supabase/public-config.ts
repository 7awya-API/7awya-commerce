/**
 * Browser-public Supabase configuration for the consolidated GARHY TECH PLATFORM
 * project. Supabase publishable keys are intentionally safe to ship to a
 * browser; authorization remains enforced by Auth and Postgres RLS.
 *
 * Deployment environment variables may override these values for an isolated
 * Preview, but the production authentication route must not become unusable
 * merely because a build system failed to expose a VITE_ variable.
 */
const GARHY_PRODUCTION_SUPABASE_URL = "https://zuvcvsrmrhgybgwkuvfo.supabase.co";
const GARHY_PRODUCTION_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_tNKTFQpUSSB6VOCvMvSayQ_us7c48SI";

const isVercelPreview = import.meta.env.GT_VERCEL_ENV === "preview";
const previewSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || "";
const previewPublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || "";

/**
 * Preview must never silently authenticate against the shared Production
 * project. A missing isolated Preview binding deliberately leaves public Auth
 * unconfigured so protected/auth flows fail closed instead of using Production.
 */
export const GT_SUPABASE_URL = isVercelPreview
  ? previewSupabaseUrl
  : previewSupabaseUrl || GARHY_PRODUCTION_SUPABASE_URL;

export const GT_SUPABASE_PUBLISHABLE_KEY = isVercelPreview
  ? previewPublishableKey
  : previewPublishableKey || GARHY_PRODUCTION_SUPABASE_PUBLISHABLE_KEY;
