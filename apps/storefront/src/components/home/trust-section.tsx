import { Languages, MonitorSmartphone, ShoppingBag, Wrench } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { getMarketUi } from "@/lib/commerce/market-ui";

export function TrustSection() {
  const { locale } = useLanguage();
  const ui = getMarketUi(locale);
  const trustItems = [
    { key: "wordpress", icon: Wrench, label: ui.general.wordpressManaged },
    { key: "woocommerce", icon: ShoppingBag, label: ui.general.wooCommerceCommerce },
    { key: "mobile", icon: MonitorSmartphone, label: ui.general.mobileFirst },
    { key: "languages", icon: Languages, label: ui.general.localizedExperience },
  ] as const;

  return (
    <section
      aria-label={ui.general.platformFoundations}
      className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20 lg:px-8"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {trustItems.map(({ key, icon: Icon, label }) => (
          <div
            key={key}
            className="flex items-center gap-4 rounded-2xl border border-hairline bg-card px-5 py-5 shadow-sm"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-sm font-extrabold text-foreground">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
