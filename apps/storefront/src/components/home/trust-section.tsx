import { Languages, MonitorSmartphone, ShoppingBag, Wrench } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const trustItems = [
  {
    key: "wordpress",
    icon: Wrench,
    en: "WordPress managed",
    ar: "إدارة عبر WordPress",
  },
  {
    key: "woocommerce",
    icon: ShoppingBag,
    en: "WooCommerce commerce",
    ar: "تجارة عبر WooCommerce",
  },
  {
    key: "mobile",
    icon: MonitorSmartphone,
    en: "Mobile-first experience",
    ar: "تجربة مهيأة للجوال",
  },
  {
    key: "languages",
    icon: Languages,
    en: "Arabic & English",
    ar: "العربية والإنجليزية",
  },
] as const;

export function TrustSection() {
  const { lang } = useLanguage();

  return (
    <section
      aria-label={lang === "ar" ? "مزايا المنصة" : "Platform foundations"}
      className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20 lg:px-8"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {trustItems.map(({ key, icon: Icon, en, ar }) => (
          <div
            key={key}
            className="flex items-center gap-4 rounded-2xl border border-hairline bg-card px-5 py-5 shadow-sm"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-sm font-extrabold text-foreground">
              {lang === "ar" ? ar : en}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
