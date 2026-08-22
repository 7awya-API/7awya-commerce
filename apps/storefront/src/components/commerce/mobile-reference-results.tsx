import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownUp, Check, ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { MobileReferenceProductCard } from "@/components/commerce/mobile-reference-product-card";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";

type SortKey = "featured" | "rating" | "price-asc" | "price-desc" | "popular";

const FILTER_ROWS = [
  ["الفئة", "Category"],
  ["الماركة", "Brand"],
  ["السعر", "Price"],
  ["العروض", "Offers"],
  ["أقل سعر", "Lowest price"],
  ["تقييم المنتج", "Product rating"],
  ["وصل حديثًا", "New arrivals"],
  ["اللغة", "Language"],
  ["المناطق", "Regions"],
  ["الحالة", "Condition"],
] as const;

const SORT_ROWS: Array<[SortKey, string, string]> = [
  ["featured", "الأحدث أولًا", "Newest first"],
  ["rating", "الأعلى تقييمًا", "Highest rated"],
  ["price-asc", "الأقل سعرًا", "Lowest price"],
  ["price-desc", "الأعلى سعرًا", "Highest price"],
  ["popular", "الأكثر مبيعًا", "Most popular"],
];

export function MobileReferenceResults({
  category,
  products,
}: {
  category: string;
  products: CatalogProduct[];
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const Back = arabic ? ChevronRight : ChevronLeft;
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");

  const sortedProducts = useMemo(() => {
    const next = [...products];
    if (sort === "rating") return next.sort((a, b) => b.rating - a.rating);
    if (sort === "price-asc") return next.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return next.sort((a, b) => b.price - a.price);
    if (sort === "popular") return next.sort((a, b) => b.review_count - a.review_count);
    return next;
  }, [products, sort]);

  return (
    <div className="relative bg-white pb-40 md:hidden" data-reference-mobile-results>
      <div className="sticky top-[104px] z-20 border-b border-neutral-100 bg-white px-3 py-2 shadow-[0_4px_16px_-14px_rgba(0,0,0,.5)]">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {["العروض", "برنداتك المفضلة", "الفئة"].map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => setFilterOpen(true)}
              className="shrink-0 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[9px] font-bold text-neutral-700"
            >
              {arabic
                ? label
                : label === "العروض"
                  ? "Offers"
                  : label === "الفئة"
                    ? "Category"
                    : "Brands"}
            </button>
          ))}
        </div>
      </div>

      <section className="px-3 py-3">
        <h1 className="text-[15px] font-black text-neutral-950">{category.replace(/-/g, " ")}</h1>
        <p className="mt-1 text-[10px] text-neutral-500">
          {arabic ? `${products.length} منتج` : `${products.length} products`}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-4">
          {sortedProducts.length > 0
            ? sortedProducts.map((product) => (
                <MobileReferenceProductCard key={product.id} product={product} compact />
              ))
            : Array.from({ length: 9 }, (_, index) => (
                <div key={index} className="w-full">
                  <div className="aspect-[.9] animate-pulse rounded-xl bg-neutral-100" />
                  <div className="mt-2 h-2 w-4/5 rounded bg-neutral-100" />
                  <div className="mt-1 h-2 w-2/3 rounded bg-neutral-100" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-neutral-100" />
                </div>
              ))}
        </div>
      </section>

      <div className="fixed inset-x-3 bottom-[78px] z-30 grid grid-cols-2 gap-2 md:hidden">
        <button
          type="button"
          onClick={() => setSortOpen(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#1769e0] text-xs font-black text-white shadow-lg"
        >
          <ArrowDownUp className="h-4 w-4" />
          {arabic ? "الترتيب" : "Sort"}
        </button>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#1769e0] bg-white text-xs font-black text-[#1769e0] shadow-lg"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {arabic ? "التصفية" : "Filter"}
        </button>
      </div>

      <AnimatePresence>
        {filterOpen ? (
          <motion.div
            initial={{ x: arabic ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: arabic ? "100%" : "-100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 z-[120] flex flex-col bg-white md:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-14 items-center justify-between border-b border-neutral-100 px-4">
              <button
                type="button"
                aria-label={arabic ? "رجوع" : "Back"}
                onClick={() => setFilterOpen(false)}
                className="grid h-9 w-9 place-items-center"
              >
                <Back className="h-5 w-5" />
              </button>
              <strong className="text-base font-black">{arabic ? "فلترة" : "Filters"}</strong>
              <button
                type="button"
                aria-label={arabic ? "إغلاق" : "Close"}
                onClick={() => setFilterOpen(false)}
                className="grid h-9 w-9 place-items-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {FILTER_ROWS.map(([ar, en]) => (
                <button
                  key={en}
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between border-b border-neutral-100 px-4 text-sm font-bold"
                >
                  <span>{arabic ? ar : en}</span>
                  <ChevronLeft className="h-4 w-4 text-neutral-400 rtl:rotate-180" />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-[1fr_1.4fr] gap-2 border-t border-neutral-100 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <button
                type="button"
                className="h-11 rounded-sm border border-[#1769e0] text-xs font-black text-[#1769e0]"
              >
                {arabic ? "إعادة تعيين" : "Reset"}
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="h-11 rounded-sm bg-[#1769e0] text-xs font-black text-white"
              >
                {arabic ? `تطبيق ${products.length} منتجًا` : `Apply ${products.length} products`}
              </button>
            </div>
          </motion.div>
        ) : null}

        {sortOpen ? (
          <>
            <motion.button
              type="button"
              aria-label={arabic ? "إغلاق" : "Close"}
              className="fixed inset-0 z-[110] bg-black/35 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSortOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-x-0 bottom-0 z-[120] rounded-t-2xl bg-white pb-[max(12px,env(safe-area-inset-bottom))] md:hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-neutral-300" />
              <div className="flex items-center justify-between px-4 py-4">
                <strong className="text-base font-black">
                  {arabic ? "ترتيب النتائج" : "Sort results"}
                </strong>
                <button type="button" onClick={() => setSortOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              {SORT_ROWS.map(([key, ar, en]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSort(key);
                    setSortOpen(false);
                  }}
                  className="flex min-h-12 w-full items-center justify-between border-t border-neutral-100 px-4 text-sm font-semibold"
                >
                  <span>{arabic ? ar : en}</span>
                  <span className="grid h-5 w-5 place-items-center rounded-full border border-neutral-300">
                    {sort === key ? <Check className="h-3.5 w-3.5 text-[#1769e0]" /> : null}
                  </span>
                </button>
              ))}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
