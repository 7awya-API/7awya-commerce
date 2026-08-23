import { Link } from "@tanstack/react-router";

import { GTEmptyCartIllustration } from "@/components/commerce/gt-empty-cart-illustration";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";
import "@/gt-surface-system.css";

export function MobileReferenceEmptyCart({ products }: { products: CatalogProduct[] }) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <div className="bg-[#f4f4f4] pb-24 md:hidden" data-reference-empty-cart>
      <section className="gt-cart-stage flex min-h-[360px] flex-col items-center justify-center px-5 py-7 text-center">
        <div className="mb-2" aria-hidden>
          <GTEmptyCartIllustration />
        </div>
        <h1 className="text-[17px] font-black text-foreground">
          {arabic ? "سلتك جاهزة لأول اختيار" : "Your cart is ready for your first pick"}
        </h1>
        <p className="mt-1 max-w-[260px] text-[11px] font-medium leading-5 text-muted-foreground">
          {arabic
            ? "ابدأ من الأقسام أو المنتجات المتاحة فعليًا داخل GARHY TECH."
            : "Start with the categories or products actually available in GARHY TECH."}
        </p>
        <Link
          to="/catalog"
          className="mt-5 inline-flex h-11 min-w-[180px] items-center justify-center rounded-full bg-[#1769e0] px-6 text-xs font-black text-white shadow-[0_14px_30px_-22px_rgba(23,105,224,.9)] active:scale-[.985]"
        >
          {arabic ? "ابدأ التسوق" : "Start shopping"}
        </Link>
      </section>

      <MobileReferenceRail
        titleAr="الأفضل مبيعًا عشانك"
        titleEn="Best sellers for you"
        products={products}
        slow
      />
    </div>
  );
}
