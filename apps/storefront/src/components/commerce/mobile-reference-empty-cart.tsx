import { Link } from "@tanstack/react-router";
import { ImageIcon, ShoppingCart } from "lucide-react";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";

export function MobileReferenceEmptyCart({ products }: { products: CatalogProduct[] }) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <div className="bg-[#f4f4f4] pb-24 md:hidden" data-reference-empty-cart>
      <section className="flex min-h-[310px] flex-col items-center justify-center px-5 py-7 text-center">
        <div className="relative mb-4 grid h-28 w-28 place-items-center rounded-full bg-white text-neutral-300 shadow-sm">
          <ShoppingCart className="h-12 w-12" strokeWidth={1.6} aria-hidden />
          <span className="absolute -end-1 bottom-2 grid h-9 w-9 place-items-center rounded-xl bg-[#ffed00] text-neutral-950 shadow">
            <ImageIcon className="h-4 w-4" aria-hidden />
          </span>
        </div>
        <h1 className="text-[17px] font-black text-neutral-950">
          {arabic ? "ما حطيت شي بالعربة" : "Your cart is empty"}
        </h1>
        <p className="mt-1 text-[11px] font-medium text-neutral-500">
          {arabic ? "إيش مستني؟" : "What are you waiting for?"}
        </p>
        <Link
          to="/catalog"
          className="mt-5 inline-flex h-11 min-w-[170px] items-center justify-center rounded-md bg-neutral-950 px-6 text-xs font-black text-white active:scale-[.99]"
        >
          {arabic ? "تسوق الحين" : "Shop now"}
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
