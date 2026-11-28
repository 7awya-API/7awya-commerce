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
    <div className="bg-background pb-24 md:hidden" data-reference-empty-cart>
      <section className="gt-cart-stage gt-surface-empty flex min-h-[360px] flex-col items-center justify-center px-5 py-7 text-center">
        <div className="relative z-10 mb-2">
          <GTEmptyCartIllustration
            label={arabic ? "BOXY — الصندوق فارغ" : "BOXY is empty"}
          />
        </div>
        <h1 className="text-[17px] font-black text-foreground">
          {arabic ? "BOXY جاهز لاختيارك الأول" : "BOXY is ready for your first pick"}
        </h1>
        <p className="mt-1 max-w-[260px] text-[11px] font-medium leading-5 text-muted-foreground">
          {arabic
            ? "ابدأ من الأقسام أو المنتجات المتاحة، وسيحتفظ بها BOXY حتى إتمام طلبك."
            : "Choose from available categories and products. BOXY will keep your picks ready for checkout."}
        </p>
        <Link
          to="/catalog"
          className="relative z-10 mt-5 inline-flex h-11 min-w-[180px] items-center justify-center rounded-full bg-brand px-6 text-xs font-black text-brand-foreground shadow-[0_14px_30px_-22px_rgba(23,105,224,.9)] active:scale-[.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45 focus-visible:ring-offset-2"
        >
          {arabic ? "ابدأ التسوق" : "Start shopping"}
        </Link>
      </section>

      <MobileReferenceRail
        titleAr="استكشف منتجات المتجر"
        titleEn="Explore store products"
        products={products}
        slow
      />
    </div>
  );
}
