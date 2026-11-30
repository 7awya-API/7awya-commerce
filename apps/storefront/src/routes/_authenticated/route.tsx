import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { verifyAuthenticated } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    try {
      // This parent route definition is referenced by the generated route tree
      // for every visitor. Keep the Supabase SDK out of the public bootstrap and
      // load it only when navigation actually enters an authenticated route.
      const { isSupabaseConfigured, supabase } = await import("@/integrations/supabase/client");
      if (!isSupabaseConfigured()) {
        throw redirect({ to: "/auth" });
      }

      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw redirect({ to: "/auth" });

      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!assuranceError && assurance.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
        throw redirect({ to: "/auth" });
      }

      // Defense-in-depth: re-validate the session at the server boundary. The
      // client check above runs first; this ensures the guard also holds server-side.
      await verifyAuthenticated();
      return { user: data.user };
    } catch {
      throw redirect({ to: "/auth" });
    }
  },
  component: () => <Outlet />,
});
