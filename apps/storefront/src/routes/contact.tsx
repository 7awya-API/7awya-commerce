import { createFileRoute, redirect } from "@tanstack/react-router";
import { ContactCenter } from "@/components/common/contact-center";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getProtectedContactDirectory } from "@/lib/api/contact.functions";
import { verifyAuthenticated } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/contact")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Contact — GARHY Market" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async () => {
    try {
      const { isSupabaseConfigured, supabase } = await import("@/integrations/supabase/client");
      if (!isSupabaseConfigured()) throw redirect({ to: "/auth" });

      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw redirect({ to: "/auth" });

      await verifyAuthenticated();
    } catch {
      throw redirect({ to: "/auth" });
    }
  },
  loader: async () => getProtectedContactDirectory(),
  component: ContactPage,
});

function ContactPage() {
  const { lang } = useLanguage();
  const directory = Route.useLoaderData();
  const ar = lang === "ar";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <div className="relative overflow-hidden border-b border-hairline bg-gradient-to-b from-brand-soft/50 to-background">
          <div className="relative z-10 mx-auto max-w-3xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-brand">
              {ar ? "للأعضاء فقط" : "Members only"}
            </p>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
              {ar ? "دليل التواصل" : "Contact directory"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              {ar
                ? "اختر الإجراء المطلوب وسيتم فتح القناة المناسبة مباشرة."
                : "Choose an action and we will open the appropriate channel directly."}
            </p>
          </div>
        </div>
        <ContactCenter directory={directory} />
      </main>
      <SiteFooter />
    </div>
  );
}
