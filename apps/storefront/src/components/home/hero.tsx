import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  CreditCard,
  Gamepad2,
  Headphones,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Truck,
} from "lucide-react";

import { useLanguage } from "@/hooks/use-language";

const CATEGORY_LINKS = [
  { ar: "الإلكترونيات", en: "Electronics", Icon: Smartphone },
  { ar: "أدوات المطورين", en: "Developer tools", Icon: Code2 },
  { ar: "الألعاب", en: "Gaming", Icon: Gamepad2 },
  { ar: "الأزياء", en: "Fashion", Icon: Shirt },
] as const;

const FEATURE_ITEMS = [
  { Icon: Truck, ar: "شحن", en: "Shipping" },
  { Icon: CreditCard, ar: "دفع آمن", en: "Secure pay" },
  { Icon: ShieldCheck, ar: "ثقة", en: "Trust" },
  { Icon: Headphones, ar: "دعم", en: "Support" },
] as const;

export function Hero() {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");
  const Arrow = arabic ? ArrowLeft : ArrowRight;

  return (
    <section
      data-brand-hero
      className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-7 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-[30px] border border-brand/15 bg-card shadow-[0_28px_90px_-42px_rgba(24,91,255,0.42)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-95"
          aria-hidden
          style={{
            background:
              "radial-gradient(circle at 10% 10%, rgba(56,132,255,.18), transparent 34%), radial-gradient(circle at 92% 28%, rgba(255,91,161,.12), transparent 25%), linear-gradient(135deg, rgba(255,255,255,.98), rgba(244,249,255,.96) 48%, rgba(252,246,250,.95))",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(rgba(45,112,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(45,112,255,.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,.45), transparent 72%)",
          }}
        />

        <div className="relative grid gap-7 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-10 lg:px-10 lg:py-10">
          <div className="relative order-2 mx-auto w-full max-w-[520px] lg:order-1">
            <div className="relative mx-auto aspect-square max-w-[500px] overflow-hidden rounded-[28px] border border-white/70 bg-white/55 shadow-[0_20px_70px_-38px_rgba(18,84,205,0.45)] backdrop-blur-sm">
              <img
                src="/assets/gt-hero-emblem.webp"
                alt="GARHY TECH GT lion emblem"
                width={720}
                height={720}
                className="h-full w-full object-cover"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
              <div className="pointer-events-none absolute inset-x-8 bottom-5 h-10 rounded-full bg-brand/15 blur-2xl" />
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-3 py-1.5 text-[11px] font-extrabold text-brand shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {arabic ? "GARHY TECH · GT MARKETPLACE" : "GARHY TECH · GT MARKETPLACE"}
            </div>

            <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.1] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[58px] lg:leading-[1.04]">
              {arabic ? (
                <>
                  تقنية <span className="text-brand">تُلهم</span>. جودة{" "}
                  <span className="text-brand">تُوثق</span>.
                </>
              ) : (
                <>
                  Technology that <span className="text-brand">inspires</span>. Quality you can{" "}
                  <span className="text-brand">trust</span>.
                </>
              )}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              {arabic
                ? "تجربة تسوق ذكية تجمع التقنية والمنتجات والخدمات الرقمية في واجهة سريعة وواضحة، بهوية GARHY TECH ومساعدة Hana AI."
                : "A smart marketplace for technology, products and digital services — fast, clear, and powered by the GARHY TECH identity with Hana AI assistance."}
            </p>

            <Link
              to="/search"
              className="mt-6 flex min-h-12 w-full max-w-2xl items-center gap-3 rounded-2xl border border-brand/20 bg-white/90 px-4 text-start text-sm font-semibold text-muted-foreground shadow-[0_12px_35px_-22px_rgba(24,91,255,.42)] transition-all hover:border-brand/40 hover:shadow-[0_16px_40px_-24px_rgba(24,91,255,.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              <Search className="h-4 w-4 shrink-0 text-brand" aria-hidden />
              <span className="min-w-0 flex-1 truncate">
                {arabic ? "ابحث عن منتج أو فئة أو خدمة" : "Search products, categories or services"}
              </span>
              <Arrow className="h-4 w-4 shrink-0 text-brand" aria-hidden />
            </Link>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORY_LINKS.map(({ ar, en, Icon }) => (
                <Link
                  key={en}
                  to="/catalog"
                  className="group flex min-h-20 flex-col justify-between rounded-2xl border border-brand/10 bg-white/75 p-3 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-xl border border-brand/15 bg-brand/5 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="mt-3 text-xs font-extrabold text-foreground">
                    {arabic ? ar : en}
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FEATURE_ITEMS.map(({ Icon, ar, en }) => (
                  <div
                    key={en}
                    className="flex items-center gap-2 rounded-xl border border-hairline bg-white/70 px-3 py-2 text-[11px] font-bold text-foreground/80"
                  >
                    <Icon className="h-3.5 w-3.5 text-brand" aria-hidden />
                    <span>{arabic ? ar : en}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                data-hana-hero-entry
                className="group flex min-h-14 items-center gap-3 rounded-2xl border border-pink-200 bg-pink-50/90 px-3 text-start shadow-sm transition-all hover:-translate-y-0.5 hover:border-pink-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/50"
                onClick={() => {
                  document
                    .querySelector<HTMLButtonElement>("[aria-controls='gt-bot-storefront-dialog']")
                    ?.click();
                }}
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-white">
                  <img
                    src="/assets/hana-ai.webp"
                    alt="Hana AI"
                    width={512}
                    height={512}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="min-w-0">
                  <strong className="block text-sm font-black text-pink-600">Hana AI</strong>
                  <span className="block truncate text-[11px] font-semibold text-foreground/65">
                    {arabic ? "مساعدتك الذكية" : "Your smart assistant"}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
