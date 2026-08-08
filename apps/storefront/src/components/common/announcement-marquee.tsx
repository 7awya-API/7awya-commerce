import { ShieldCheck, ShoppingBag } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function AnnouncementMarquee() {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <div
      className="border-b border-white/10 bg-neutral-950 text-white"
      role="region"
      aria-label={ar ? "إعلانات المتجر" : "Store announcements"}
    >
      <div className="mx-auto flex min-h-8 max-w-7xl items-center justify-center gap-3 px-4 py-1.5 text-[11px] font-semibold sm:justify-between sm:px-6 lg:px-8">
        <span className="inline-flex min-w-0 items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden />
          <span className="whitespace-normal text-center leading-4 sm:text-start">
            {ar ? "GT Marketplace من GARHY TECH" : "GT Marketplace by GARHY TECH"}
          </span>
        </span>

        <span className="hidden items-center gap-2 text-white/80 sm:inline-flex">
          <ShoppingBag className="h-3.5 w-3.5 text-amber-300" aria-hidden />
          <span>
            {ar
              ? "أضف منتجاتك وصورها من WooCommerce"
              : "Add products and imagery from WooCommerce"}
          </span>
        </span>
      </div>
    </div>
  );
}
