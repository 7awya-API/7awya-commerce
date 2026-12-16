import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/hooks/use-language";

const BANNERS = [
  {
    key: "main",
    image: "/assets/banners/hawya-main.svg",
    href: "/catalog" as const,
    titleAr: "HΛW¥A STORE",
    titleEn: "HΛW¥A STORE",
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
      className="gt-store-campaign-banners"
      aria-label={arabic ? "بنرات HΛW¥A STORE" : "HΛW¥A STORE campaign banners"}
      data-store-campaign-banners
    >
      {BANNERS.map((banner) => (
        <Link
          key={banner.key}
          to={banner.href}
          aria-label={
            arabic ? `${banner.titleAr} — استكشف الآن` : `${banner.titleEn} — Explore now`
          }
          className="gt-store-campaign-banner"
        >
          <img
            src={banner.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="gt-store-campaign-banner__image"
          />
          {banner.key !== "main" && (
            <>
              <span className="gt-store-campaign-banner__shade" />
              <span className="gt-store-campaign-banner__content">
                <strong className="gt-store-campaign-banner__title">
                  {arabic ? banner.titleAr : banner.titleEn}
                </strong>
                <span className="gt-store-campaign-banner__body">
                  {arabic ? banner.bodyAr : banner.bodyEn}
                </span>
                <span className="gt-store-campaign-banner__cta">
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
