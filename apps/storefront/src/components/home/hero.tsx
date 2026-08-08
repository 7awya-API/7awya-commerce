import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const EMPTY_TILES = Array.from({ length: 4 }, (_, index) => index);

export function Hero() {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-7 lg:px-8">
      <div className="relative overflow-hidden rounded-[28px] border border-amber-300/20 bg-neutral-950 text-white shadow-2xl shadow-black/20">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          aria-hidden
          style={{
            background:
              "radial-gradient(circle at 12% 0%, rgba(245, 196, 81, .20), transparent 34%), radial-gradient(circle at 92% 18%, rgba(255,255,255,.08), transparent 28%)",
          }}
        />

        <div className="relative grid gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:px-12 lg:py-16">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              GARHY TECH · GT MARKETPLACE
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.03] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
              {ar ? (
                <>
                  متجر واحد. تجربة <span className="text-amber-300">أكثر احترافية.</span>
                </>
              ) : (
                <>
                  One storefront. <span className="text-amber-300">Built to feel premium.</span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              {ar
                ? "واجهة نظيفة وسريعة مرتبطة مباشرة بـ WordPress وWooCommerce. أضف منتجاتك وصورها لاحقًا وستظهر تلقائيًا داخل القالب بدون إعادة بناء الواجهة."
                : "A clean, fast storefront connected directly to WordPress and WooCommerce. Add products and images later and they will populate the template automatically."}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/catalog"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-300 px-6 text-sm font-extrabold text-neutral-950 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                {ar ? "استعرض المتجر" : "Explore catalog"}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
              <Link
                to="/catalog"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-6 text-sm font-bold text-white transition-colors hover:bg-white/[0.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                {ar ? "الأقسام" : "Browse categories"}
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-white/70">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-300" aria-hidden />
                {ar ? "تجارة موثوقة" : "Trusted commerce"}
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-amber-300" aria-hidden />
                {ar ? "شحن حقيقي من WooCommerce" : "Real WooCommerce shipping"}
              </span>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.045] p-4 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300">
                    {ar ? "قالب المنتجات" : "Product template"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white/80">
                    {ar ? "جاهز لصورك ومنتجاتك" : "Ready for your products and imagery"}
                  </p>
                </div>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-bold text-white/50">
                  WooCommerce
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {EMPTY_TILES.map((tile) => (
                  <div
                    key={tile}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/80"
                    aria-hidden
                  >
                    <div className="aspect-[4/3] border-b border-white/10 bg-white/[0.025]" />
                    <div className="space-y-2.5 p-3">
                      <div className="h-2.5 w-2/3 rounded-full bg-white/10" />
                      <div className="h-2.5 w-1/2 rounded-full bg-white/[0.06]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
