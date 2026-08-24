/**
 * Browser-public Supabase configuration for the canonical GT Marketplace
 * project. Supabase publishable keys are intentionally safe to ship to a
 * browser; authorization remains enforced by Auth and Postgres RLS.
 *
 * Deployment environment variables may override these values for an isolated
 * Preview, but the production authentication route must not become unusable
 * merely because a build system failed to expose a VITE_ variable.
 */
export const GT_SUPABASE_URL = "https://mtbnoqqfhpplpgzzgnth.supabase.co";
export const GT_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_mR0iW24StACr6OLlxveCKA_1G4ypqF4";

