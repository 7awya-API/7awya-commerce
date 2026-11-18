/**
 * Browser-public Supabase configuration for the GARHY Platform project
 * (uogjtebmwlholssfejnm). It must match SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY
 * on the garhy-market-store Worker so the browser and the server talk to the
 * same project. Supabase publishable keys are intentionally safe to ship to a
 * browser; authorization remains enforced by Auth and Postgres RLS.
 *
 * Deployment environment variables may override these values for an isolated
 * Preview, but the production authentication route must not become unusable
 * merely because a build system failed to expose a VITE_ variable.
 */
export const GT_SUPABASE_URL = "https://uogjtebmwlholssfejnm.supabase.co";
export const GT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_MmJvh7yAJRawqKinia7U_w_mj8iV8pG";
