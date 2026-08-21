import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

import { ProductCard } from "@/components/commerce/product-card";
import { useLanguage } from "@/hooks/use-language";
import { toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";

type Rail = {
  key: string;
  ar: string;
  en: string;
  products: CatalogProduct[];
  accent?: "brand" | "pink";
};

function dedupe(products: CatalogProduct[]): CatalogProduct[] {
  const seen = new Set<string>();
  return products.filter((product) => {
    if (seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
}

export function MerchandisingRails({
  bestSellers,
  newArrivals,
  recommended,
  trending,
}: {
  bestSellers: CatalogProduct[];
  newArrivals: CatalogProduct[];
  recommended: CatalogProduct[];
  trending: CatalogProduct[];
}) {
  const { lang, locale } = useLanguage();
  const arabic = locale.startsWith("ar");
  const Arrow = arabic ? ArrowLeft : ArrowRight;
  const all = dedupe([...bestSellers, ...newArrivals, ...recommended, ...trending]);
  const discounted = all.filter(
    (product) => product.compare_at_price !== null && product.compare_at_price > product.price,
  );

  const rails: Rail[] = [
    {
      key: "offers",
      ar: "عروض متاحة الآن",
      en: "Live offers",
      products: discounted,
      accent: "pink",
    },
    { key: "best", ar: "الأكثر مبيعًا", en: "Best sellers", products: bestSellers },
    { key: "new", ar: "وصل حديثًا", en: "New arrivals", products: newArrivals },
    { key: "recommended", ar: "مختارة لك", en: "Selected for you", products: recommended },
    { key: "trending", ar: "الأعلى تقييمًا", en: "Top rated", products: trending },
  ];
  const visibleRails = rails.filter((rail) => rail.products.length > 0);

  if (!visibleRails.length) return null;

  return (
    <section data-merchandising-rails className="space-y-7 py-4 sm:space-y-9 sm:py-6">
      {visibleRails.map((rail) => (
        <div key={rail.key} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={
              rail.accent === "pink"
                ? "overflow-hidden rounded-[26px] border border-conversion/20 bg-[linear-gradient(135deg,rgba(255,248,252,.96),rgba(255,255,255,.98))] py-5 shadow-sm"
                : "py-2"
            }
          >
            <div className="mb-4 flex items-center justify-between gap-3 px-1 sm:px-2">
              <div className="min-w-0">
                <span
                  className={
                    rail.accent === "pink"
                      ? "inline-flex items-center gap-1.5 rounded-full bg-conversion/10 px-2.5 py-1 text-[10px] font-black text-conversion"
                      : "inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-black text-brand"
                  }
                >
                  <Sparkles className="h-3 w-3" aria-hidden />
                  GARHY TECH
                </span>
                <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">
                  {arabic ? rail.ar : rail.en}
                </h2>
              </div>
              <Link
                to="/catalog"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand/15 bg-card px-3 py-2 text-xs font-extrabold text-brand shadow-sm transition hover:border-brand/35 hover:bg-brand-soft"
              >
                {arabic ? "عرض الكل" : "View all"}
                <Arrow className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>

            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 sm:gap-4 sm:px-2">
              {rail.products.slice(0, 10).map((product, index) => (
                <div
                  key={`${rail.key}-${product.id}`}
                  className="w-[72vw] min-w-[210px] max-w-[260px] shrink-0 snap-start sm:w-[238px]"
                >
                  <ProductCard
                    product={{
                      ...toProduct(product, lang),
                      // Woo `orderby=rating` powers this rail. Do not relabel
                      // rating-ranked products as “trending” without a separate
                      // merchandising signal from WordPress.
                      badge: rail.key === "trending" ? undefined : toProduct(product, lang).badge,
                    }}
                    gallery={product.gallery_urls}
                    priority={rail.key === "offers" && index < 2}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
