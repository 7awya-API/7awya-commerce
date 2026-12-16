import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/hooks/use-language";

const BANNERS = [
  {
    key: "main",
    image: "/assets/banners/hawya-main.svg",
    href: "/catalog" as const,
    titleAr: "HΛW¥Λ STORΞ",
    titleEn: "HΛW¥Λ STORΞ",
    bodyAr: "وجهتك لاكتشاف الأقسام والمنتجات المتاحة.",
    bodyEn: "Your destination to discover categories and available products.",
  },
  {
    key: "catalog",
    image: "/assets/banners/catalog-discovery.svg",
    href: "/catalog" as const,
    titleAr: "اكتشف أقسام المتجر",
    titleEn: "Explore the catalogue",
    bodyAr: "تصفح الأقسام والمنتجات المتاحة.",
    bodyEn: "Browse categories and available products.",
  },
  {
    key: "hana",
    image: "/assets/banners/hana-assistant.svg",
    href: "/hana" as const,
    titleAr: "HΛNΛ Λi",
    titleEn: "HΛNΛ Λi",
    bodyAr: "المساعدة الذكية داخل تجربة المتجر.",
    bodyEn: "Smart assistance across the store experience.",
  },
] as const;

export function StoreCampaignBanners() {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");

  return (
    <section
      className={[
        "mx-auto grid max-w-7xl grid-cols-1 gap-3 px-3 pb-5 pt-1",
        "sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8",
      ].join(" ")}
      aria-label={arabic ? "بنرات HΛW¥Λ STORΞ" : "HΛW¥Λ STORΞ campaign banners"}
      data-store-campaign-banners
    >
      {BANNERS.map((banner) => (
        <Link
          key={banner.key}
          to={banner.href}
          aria-label={
            arabic ? `${banner.titleAr} — استكشف الآن` : `${banner.titleEn} — Explore now`
          }
          className={[
            "group relative block min-h-[150px] overflow-hidden rounded-[22px]",
            "border border-white/10 bg-[#111317] shadow-[0_16px_38px_-28px_rgba(0,0,0,.85)]",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-[#f47721] sm:min-h-[190px]",
          ].join(" ")}
        >
          <img
            src={banner.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {banner.key === "main" ? null : (
            <>
              <span
                className={[
                  "absolute inset-0 bg-gradient-to-r",
                  "from-[#08090b]/95 via-[#08090b]/65 to-transparent",
                ].join(" ")}
              />
              <span
                className={[
                  "relative z-10 flex min-h-[150px] max-w-[72%] flex-col justify-center p-5",
                  "text-white sm:min-h-[190px] sm:p-6",
                  ].join(" ")}
              >
                <strong className="text-xl font-black tracking-tight text-[#ff9b42] sm:text-2xl">
                  {arabic ? banner.titleAr : banner.titleEn}
                </strong>
                <span className="mt-2 text-xs font-semibold leading-6 text-white/85 sm:text-sm">
                  {arabic ? banner.bodyAr : banner.bodyEn}
                </span>
                <span className="mt-3 text-[11px] font-black text-white">
                  {arabic ? "استكشف الآن ←" : "Explore now →"}
                </span>
              </span>
            </>
          )}
        </Link>
      ))}
    </section>
  );
}
