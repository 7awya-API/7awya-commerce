import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircleMore, ShoppingBag, Sparkles } from "lucide-react";
import { useMemo } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { HanaConversation } from "@/components/common/hana-conversation";

export const Route = createFileRoute("/_authenticated/hana")({
  head: () => ({
    meta: [
      { title: "Hana AI — GARHY Market" },
      {
        name: "description",
        content:
          "Hana AI is the smart shopping assistant for GARHY Market products, shopping, cart, account, orders and store support.",
      },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: HanaStorePage,
});

function HanaStorePage() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const suggestions = useMemo(
    () =>
      ar
        ? [
            "ساعديني أختار منتجًا من المتجر",
            "ما المنتجات المتاحة؟",
            "كيف أتابع طلبي؟",
            "اشرحِي لي خطوات الشراء",
          ]
        : [
            "Help me choose a store product",
            "What products are available?",
            "How do I track my order?",
            "Explain how checkout works",
          ],
    [ar],
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[#f6f8fc] text-neutral-950" dir={ar ? "rtl" : "ltr"}>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 pb-24 pt-4 sm:px-6 md:pb-8 md:pt-8">
        <section className="overflow-hidden rounded-[28px] border border-blue-100 bg-white shadow-[0_22px_70px_-35px_rgba(23,105,224,.35)]">
          <header className="border-b border-neutral-100 bg-[radial-gradient(circle_at_top_right,rgba(23,105,224,.12),transparent_42%),linear-gradient(180deg,#fff,#f9fbff)] px-4 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-pink-100 bg-pink-50 shadow-sm">
                <img
                  src="/assets/hana-ai.webp"
                  alt="Hana AI"
                  width={320}
                  height={320}
                  className="h-full w-full object-contain"
                />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-black sm:text-2xl">Hana AI</h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-black text-[#1769e0]">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    {ar ? "GARHY Market فقط" : "GARHY Market only"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold leading-5 text-neutral-500 sm:text-sm">
                  {ar
                    ? "مساعدتك الذكية للمنتجات والتسوق والسلة والطلبات والحساب ودعم المتجر."
                    : "Your smart assistant for products, shopping, cart, orders, account and store support."}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/catalog"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-black shadow-sm"
              >
                <ShoppingBag className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {ar ? "تصفح المنتجات" : "Browse products"}
              </Link>
              <Link
                to="/account/orders"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-black shadow-sm"
              >
                <MessageCircleMore className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {ar ? "طلباتي" : "My orders"}
              </Link>
            </div>
          </header>

          <div className="flex min-h-[56dvh] flex-col bg-white">
            <HanaConversation
              key={lang}
              arabic={ar}
              authenticated
              expanded
              inputId="hana-page-input"
              suggestions={suggestions}
            />
            <p className="mt-2 text-center text-[10px] font-semibold leading-4 text-neutral-400">
              {ar
                ? "Hana Store Assistant مخصصة لـ GARHY Market فقط. للبرمجة والتطوير والتدقيق الاحترافي استخدم Hana AI Pro على garhy.ai."
                : "Hana Store Assistant is limited to GARHY Market. For professional coding, development and audits, use Hana AI Pro at garhy.ai."}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
