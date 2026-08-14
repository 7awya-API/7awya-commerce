import { ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { useRef } from "react";
import { ProductCard } from "@/components/commerce/product-card";
import { useLanguage } from "@/hooks/use-language";
import { toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";

export function ProductRail({
  id,
  eyebrow,
  title,
  products,
}: {
  id: string;
  eyebrow: { ar: string; en: string };
  title: { ar: string; en: string };
  products: CatalogProduct[];
}) {
  const { lang, dir } = useLanguage();
  const railRef = useRef<HTMLDivElement>(null);

  const scroll = (logicalDirection: "previous" | "next") => {
    const rail = railRef.current;
    if (!rail) return;
    const amount = Math.max(280, Math.min(rail.clientWidth * 0.8, 960));
    const rtlMultiplier = dir === "rtl" ? -1 : 1;
    const step = logicalDirection === "next" ? amount : -amount;
    rail.scrollBy({ left: step * rtlMultiplier, behavior: "smooth" });
  };

  return (
    <section aria-labelledby={`${id}-title`} className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            {lang === "ar" ? eyebrow.ar : eyebrow.en}
          </p>
          <h2 id={`${id}-title`} className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {lang === "ar" ? title.ar : title.en}
          </h2>
        </div>

        {products.length > 0 && (
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scroll("previous")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-card text-foreground shadow-soft transition-colors hover:border-gold/45 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label={lang === "ar" ? "المنتجات السابقة" : "Previous products"}
            >
              {dir === "rtl" ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => scroll("next")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-card text-foreground shadow-soft transition-colors hover:border-gold/45 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label={lang === "ar" ? "المنتجات التالية" : "Next products"}
            >
              {dir === "rtl" ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>

      {products.length > 0 ? (
        <div
          ref={railRef}
          tabIndex={0}
          role="region"
          aria-label={lang === "ar" ? title.ar : title.en}
          className="grid auto-cols-[minmax(222px,78vw)] grid-flow-col gap-4 overflow-x-auto pb-4 outline-none [scrollbar-width:none] snap-x snap-mandatory focus-visible:ring-2 focus-visible:ring-gold/60 [&::-webkit-scrollbar]:hidden sm:auto-cols-[minmax(238px,30vw)] lg:auto-cols-[minmax(244px,23vw)]"
        >
          {products.slice(0, 8).map((catalogProduct, index) => (
            <div key={catalogProduct.id} className="snap-start">
              <ProductCard
                product={toProduct(catalogProduct, lang)}
                gallery={catalogProduct.gallery_urls}
                priority={index < 2}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-hairline bg-surface px-6 py-9 text-center">
          <PackageSearch className="mx-auto h-7 w-7 text-gold" aria-hidden />
          <p className="mt-3 text-sm font-semibold">
            {lang === "ar" ? "لا توجد منتجات مطابقة حاليًا" : "No matching products yet"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {lang === "ar"
              ? "يتم إنشاء هذا القسم تلقائيًا من بيانات WooCommerce الحقيقية."
              : "This section is generated automatically from real WooCommerce data."}
          </p>
        </div>
      )}
    </section>
  );
}
