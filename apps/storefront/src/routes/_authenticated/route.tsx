import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { verifyAuthenticated } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  // A protected SSR-disabled document has no sign-in markup to hydrate. Load
  // the sign-in document on denial instead of racing its client-only redirect.
  beforeLoad: async ({ location }) => {
    const next = location.pathname + (location.searchStr || "");
    try {
      // This parent route definition is referenced by the generated route tree
      // for every visitor. Keep the Supabase SDK out of the public bootstrap and
      // load it only when navigation actually enters an authenticated route.
      const { isSupabaseConfigured, supabase } = await import("@/integrations/supabase/client");
      if (!isSupabaseConfigured()) {
        throw redirect({ to: "/auth", search: { next }, reloadDocument: true });
      }

      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user)
        throw redirect({ to: "/auth", search: { next }, reloadDocument: true });

      // Defense-in-depth: re-validate the session at the server boundary. The
      // client check above runs first; this ensures the guard also holds server-side.
      await verifyAuthenticated();
      return { user: data.user };
    } catch {
      throw redirect({ to: "/auth", search: { next }, reloadDocument: true });
    }
  },
  component: () => <Outlet />,
});
