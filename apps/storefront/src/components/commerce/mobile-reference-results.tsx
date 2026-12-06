import { ArrowDownUp, Check, ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { MobileReferenceProductCard } from "@/components/commerce/mobile-reference-product-card";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";
import { cn } from "@/lib/utils";
import {
  CATEGORY_VISUAL_ASSETS,
  getCategoryVisualKeyFromSlug,
} from "@/lib/commerce/category-visuals";

type SortKey = "featured" | "rating" | "price-asc" | "price-desc" | "popular";

type Filters = {
  offers: boolean;
  freeShipping: boolean;
  fastDelivery: boolean;
  topRated: boolean;
  priceMax: number | null;
  brands: string[];
};

const EMPTY_FILTERS: Filters = {
  offers: false,
  freeShipping: false,
  fastDelivery: false,
  topRated: false,
  priceMax: null,
  brands: [],
};

const PRICE_CEILINGS = [25, 50, 100, 250, 500] as const;

const SORT_ROWS: Array<[SortKey, string, string]> = [
  ["featured", "الأحدث أولًا", "Newest first"],
  ["rating", "الأعلى تقييمًا", "Highest rated"],
  ["price-asc", "الأقل سعرًا", "Lowest price"],
  ["price-desc", "الأعلى سعرًا", "Highest price"],
  ["popular", "الأكثر مبيعًا", "Most popular"],
];

function activeFilterCount(filters: Filters): number {
  return (
    Number(filters.offers) +
    Number(filters.freeShipping) +
    Number(filters.fastDelivery) +
    Number(filters.topRated) +
    Number(filters.priceMax !== null) +
    filters.brands.length
  );
}

function useSheetBehaviour(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-14 w-full items-center justify-between border-b border-hairline px-4 text-start text-sm font-bold text-foreground"
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          checked ? "bg-[#f26a21]" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[inset-inline-start]",
            checked ? "start-[22px]" : "start-0.5",
          )}
        />
      </span>
    </button>
  );
}

export function MobileReferenceResults({
  category,
  products,
  total,
}: {
  category: string;
  products: CatalogProduct[];
  total: number;
}) {
  const { lang } = useLanguage();
  const { format } = useCountry();
  const arabic = lang === "ar";
  const visualKey = getCategoryVisualKeyFromSlug(category);
  const categorySceneStyle = {
    "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[visualKey]}")`,
  } as CSSProperties;
  const Back = arabic ? ChevronRight : ChevronLeft;
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loadedProducts, setLoadedProducts] = useState(products);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");

  const closeFilter = useMemo(() => () => setFilterOpen(false), []);
  const closeSort = useMemo(() => () => setSortOpen(false), []);
  useSheetBehaviour(filterOpen, closeFilter);
  useSheetBehaviour(sortOpen, closeSort);

  useEffect(() => {
    setLoadedProducts(products);
    setFilters(EMPTY_FILTERS);
    setSort("featured");
    setLoadError("");
  }, [products, category]);

  const mapped = useMemo(
    () => loadedProducts.map((product) => ({ product, view: toProduct(product, lang) })),
    [loadedProducts, lang],
  );

  const brands = useMemo(() => {
    const names = new Set<string>();
    for (const { view } of mapped) if (view.brand) names.add(view.brand);
    return [...names].sort((a, b) => a.localeCompare(b, arabic ? "ar" : "en"));
  }, [mapped, arabic]);

  const visibleProducts = useMemo(() => {
    const filtered = mapped
      .filter(({ product, view }) => {
        if (filters.offers && !(view.compareAt && view.compareAt > view.price)) return false;
        if (filters.freeShipping && !view.freeShipping) return false;
        if (filters.fastDelivery && !view.fastDelivery) return false;
        if (filters.topRated && !(product.rating >= 4)) return false;
        if (filters.priceMax !== null && product.price > filters.priceMax) return false;
        if (filters.brands.length && !(view.brand && filters.brands.includes(view.brand)))
          return false;
        return true;
      })
      .map(({ product }) => product);

    if (sort === "rating") return filtered.sort((a, b) => b.rating - a.rating);
    if (sort === "price-asc") return filtered.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return filtered.sort((a, b) => b.price - a.price);
    if (sort === "popular") return filtered.sort((a, b) => b.review_count - a.review_count);
    return filtered;
  }, [mapped, filters, sort]);

  const canLoadMore = loadedProducts.length < total;

  const loadMore = async () => {
    if (loadingMore || !canLoadMore) return;
    setLoadingMore(true);
    setLoadError("");
    try {
      const next = await getCatalogProducts({
        data: { category, limit: 24, offset: loadedProducts.length },
      });
      setLoadedProducts((current) => {
        const ids = new Set(current.map((product) => product.id));
        return [...current, ...next.products.filter((product) => !ids.has(product.id))];
      });
    } catch {
      setLoadError(
        arabic
          ? "تعذر تحميل المزيد من المنتجات. حاول مرة أخرى."
          : "Could not load more products. Try again.",
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const activeCount = activeFilterCount(filters);
  const update = (patch: Partial<Filters>) => setFilters((current) => ({ ...current, ...patch }));
  const toggleBrand = (brand: string) =>
    setFilters((current) => ({
      ...current,
      brands: current.brands.includes(brand)
        ? current.brands.filter((value) => value !== brand)
        : [...current.brands, brand],
    }));

  const quickChips: Array<{
    key: keyof Filters;
    label: string;
    active: boolean;
    toggle: () => void;
  }> = [
    {
      key: "offers",
      label: arabic ? "العروض" : "Offers",
      active: filters.offers,
      toggle: () => update({ offers: !filters.offers }),
    },
    {
      key: "freeShipping",
      label: arabic ? "شحن مجاني" : "Free shipping",
      active: filters.freeShipping,
      toggle: () => update({ freeShipping: !filters.freeShipping }),
    },
    {
      key: "fastDelivery",
      label: arabic ? "توصيل سريع" : "Fast delivery",
      active: filters.fastDelivery,
      toggle: () => update({ fastDelivery: !filters.fastDelivery }),
    },
    {
      key: "topRated",
      label: arabic ? "تقييم 4+" : "Rated 4+",
      active: filters.topRated,
      toggle: () => update({ topRated: !filters.topRated }),
    },
  ];

  return (
    <div
      className="relative bg-background pb-40 text-foreground md:hidden"
      data-reference-mobile-results
    >
      <div className="sticky top-[104px] z-20 border-b border-hairline bg-background px-3 py-2 shadow-[0_4px_16px_-14px_rgba(0,0,0,.5)]">
        <div
          className="no-scrollbar flex gap-1.5 overflow-x-auto"
          role="toolbar"
          aria-label={arabic ? "تصفية سريعة" : "Quick filters"}
        >
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold",
              activeCount
                ? "border-[#f26a21] bg-[#f26a21] text-white"
                : "border-hairline bg-background text-foreground/80",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
            {arabic ? "فلترة" : "Filters"}
            {activeCount ? (
              <span className="rounded-full bg-white/25 px-1.5">{activeCount}</span>
            ) : null}
          </button>
          {quickChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              aria-pressed={chip.active}
              onClick={chip.toggle}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors",
                chip.active
                  ? "border-[#f26a21] bg-[#f26a21]/10 text-[#f26a21] dark:text-[#ffb17f]"
                  : "border-hairline bg-background text-foreground/80",
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <section className="px-3 py-3">
        <section
          className="mobile-category-results-hero"
          data-mobile-category-results-hero={visualKey}
          style={categorySceneStyle}
        >
          <span className="relative z-10 text-[9px] font-black uppercase tracking-[.14em] text-orange-100">
            {arabic ? "HΛW¥Λ STORE · القسم" : "HΛW¥Λ STORE · CATEGORY"}
          </span>
          <h1 className="relative z-10 mt-2 text-[20px] font-black capitalize leading-7 text-white">
            {category.replace(/-/g, " ")}
          </h1>
          <p
            className="relative z-10 mt-1 text-[11px] font-semibold text-white/85"
            aria-live="polite"
          >
            {arabic
              ? `${visibleProducts.length} من ${loadedProducts.length} محمّل · الإجمالي ${total}`
              : `${visibleProducts.length} of ${loadedProducts.length} loaded · ${total} total`}
          </p>
        </section>

        <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-4">
          {loadedProducts.length === 0 && total > 0
            ? Array.from({ length: 9 }, (_, index) => (
                <div key={index} className="w-full" aria-hidden>
                  <div className="aspect-[.9] animate-pulse rounded-xl bg-muted" />
                  <div className="mt-2 h-2 w-4/5 rounded bg-muted" />
                  <div className="mt-1 h-2 w-2/3 rounded bg-muted" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-muted" />
                </div>
              ))
            : visibleProducts.map((product) => (
                <MobileReferenceProductCard key={product.id} product={product} compact />
              ))}
        </div>

        {loadedProducts.length === 0 && total === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-hairline p-6 text-center">
            <p className="text-sm font-black">
              {arabic
                ? "لا توجد منتجات في هذا القسم حاليًا"
                : "No products are currently listed in this category"}
            </p>
          </div>
        ) : null}

        {loadedProducts.length > 0 && visibleProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-hairline p-6 text-center">
            <p className="text-sm font-black">
              {arabic ? "لا توجد منتجات تطابق هذه التصفية" : "No products match these filters"}
            </p>
            <button
              type="button"
              onClick={() => setFilters(EMPTY_FILTERS)}
              className="mt-3 inline-flex h-11 items-center rounded-full bg-[#f26a21] px-5 text-xs font-black text-white"
            >
              {arabic ? "مسح التصفية" : "Clear filters"}
            </button>
          </div>
        ) : null}

        {loadError ? (
          <p role="alert" className="mt-4 text-center text-xs font-semibold text-destructive">
            {loadError}
          </p>
        ) : null}

        {canLoadMore ? (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loadingMore}
              className="inline-flex h-11 min-w-48 items-center justify-center rounded-full border border-[#f26a21]/40 bg-background px-5 text-xs font-black text-[#f26a21] disabled:cursor-wait disabled:opacity-60 dark:text-[#ffb17f]"
            >
              {loadingMore
                ? arabic
                  ? "جارٍ تحميل المنتجات…"
                  : "Loading products…"
                : arabic
                  ? `تحميل المزيد (${loadedProducts.length} من ${total})`
                  : `Load more (${loadedProducts.length} of ${total})`}
            </button>
          </div>
        ) : null}
      </section>

      <div className="fixed inset-x-3 bottom-[78px] z-30 grid grid-cols-2 gap-2 md:hidden">
        <button
          type="button"
          onClick={() => setSortOpen(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#f26a21] text-xs font-black text-white shadow-lg active:scale-[.98]"
        >
          <ArrowDownUp className="h-4 w-4" aria-hidden />
          {arabic ? "الترتيب" : "Sort"}
        </button>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#f26a21] bg-background text-xs font-black text-[#f26a21] shadow-lg active:scale-[.98] dark:text-[#ffb17f]"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          {arabic ? "التصفية" : "Filter"}
          {activeCount ? ` (${activeCount})` : ""}
        </button>
      </div>

      {filterOpen ? (
        <div
          className={cn(
            "fixed inset-0 z-[120] flex flex-col bg-background text-foreground animate-in duration-200 md:hidden",
            arabic ? "slide-in-from-right" : "slide-in-from-left",
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="gt-results-filter-title"
        >
          <div className="flex h-14 items-center justify-between border-b border-hairline px-4">
            <button
              type="button"
              aria-label={arabic ? "رجوع" : "Back"}
              onClick={closeFilter}
              className="grid h-10 w-10 place-items-center rounded-full"
            >
              <Back className="h-5 w-5" />
            </button>
            <strong id="gt-results-filter-title" className="text-base font-black">
              {arabic ? "فلترة" : "Filters"}
            </strong>
            <button
              type="button"
              aria-label={arabic ? "إغلاق" : "Close filters"}
              onClick={closeFilter}
              className="grid h-10 w-10 place-items-center rounded-full"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <ToggleRow
              label={arabic ? "العروض والتخفيضات" : "Offers and discounts"}
              checked={filters.offers}
              onChange={(value) => update({ offers: value })}
            />
            <ToggleRow
              label={arabic ? "شحن مجاني" : "Free shipping"}
              checked={filters.freeShipping}
              onChange={(value) => update({ freeShipping: value })}
            />
            <ToggleRow
              label={arabic ? "توصيل سريع" : "Fast delivery"}
              checked={filters.fastDelivery}
              onChange={(value) => update({ fastDelivery: value })}
            />
            <ToggleRow
              label={arabic ? "تقييم 4 نجوم فأكثر" : "Rated 4 stars and up"}
              checked={filters.topRated}
              onChange={(value) => update({ topRated: value })}
            />

            <fieldset className="border-b border-hairline px-4 py-4">
              <legend className="text-sm font-black">{arabic ? "السعر حتى" : "Price up to"}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={filters.priceMax === null}
                  onClick={() => update({ priceMax: null })}
                  className={cn(
                    "rounded-full border px-3 py-2 text-xs font-bold",
                    filters.priceMax === null
                      ? "border-[#f26a21] bg-[#f26a21] text-white"
                      : "border-hairline",
                  )}
                >
                  {arabic ? "أي سعر" : "Any price"}
                </button>
                {PRICE_CEILINGS.map((ceiling) => (
                  <button
                    key={ceiling}
                    type="button"
                    aria-pressed={filters.priceMax === ceiling}
                    onClick={() => update({ priceMax: ceiling })}
                    className={cn(
                      "rounded-full border px-3 py-2 text-xs font-bold",
                      filters.priceMax === ceiling
                        ? "border-[#f26a21] bg-[#f26a21] text-white"
                        : "border-hairline",
                    )}
                    dir="ltr"
                  >
                    ≤ {format(ceiling)}
                  </button>
                ))}
              </div>
            </fieldset>

            {brands.length ? (
              <fieldset className="px-4 py-4">
                <legend className="text-sm font-black">{arabic ? "الماركة" : "Brand"}</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {brands.map((brand) => {
                    const selected = filters.brands.includes(brand);
                    return (
                      <button
                        key={brand}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleBrand(brand)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-bold",
                          selected
                            ? "border-[#f26a21] bg-[#f26a21]/10 text-[#f26a21] dark:text-[#ffb17f]"
                            : "border-hairline",
                        )}
                      >
                        {selected ? <Check className="h-3.5 w-3.5" aria-hidden /> : null}
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}
          </div>

          <div className="grid grid-cols-[1fr_1.4fr] gap-2 border-t border-hairline bg-background p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setFilters(EMPTY_FILTERS)}
              disabled={!activeCount}
              className="h-11 rounded-xl border border-[#f26a21] text-xs font-black text-[#f26a21] disabled:opacity-40 dark:text-[#ffb17f]"
            >
              {arabic ? "إعادة تعيين" : "Reset"}
            </button>
            <button
              type="button"
              onClick={closeFilter}
              className="h-11 rounded-xl bg-[#f26a21] text-xs font-black text-white"
            >
              {arabic
                ? `عرض ${visibleProducts.length} منتجًا`
                : `Show ${visibleProducts.length} products`}
            </button>
          </div>
        </div>
      ) : null}

      {sortOpen ? (
        <>
          <button
            type="button"
            aria-label={arabic ? "إغلاق الترتيب" : "Close sorting"}
            className="fixed inset-0 z-[110] bg-black/40 animate-in fade-in duration-200 md:hidden"
            onClick={closeSort}
          />
          <div
            className="fixed inset-x-0 bottom-0 z-[120] rounded-t-2xl bg-background pb-[max(12px,env(safe-area-inset-bottom))] text-foreground animate-in slide-in-from-bottom duration-200 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gt-results-sort-title"
          >
            <div
              className="mx-auto mt-2 h-1 w-10 rounded-full bg-muted-foreground/40"
              aria-hidden
            />
            <div className="flex items-center justify-between px-4 py-4">
              <strong id="gt-results-sort-title" className="text-base font-black">
                {arabic ? "ترتيب النتائج" : "Sort results"}
              </strong>
              <button
                type="button"
                onClick={closeSort}
                aria-label={arabic ? "إغلاق" : "Close sorting"}
                className="grid h-10 w-10 place-items-center rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div role="radiogroup" aria-labelledby="gt-results-sort-title">
              {SORT_ROWS.map(([key, ar, en]) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={sort === key}
                  onClick={() => {
                    setSort(key);
                    closeSort();
                  }}
                  className="flex min-h-12 w-full items-center justify-between border-t border-hairline px-4 text-sm font-semibold"
                >
                  <span>{arabic ? ar : en}</span>
                  <span className="grid h-5 w-5 place-items-center rounded-full border border-hairline">
                    {sort === key ? <Check className="h-3.5 w-3.5 text-[#f26a21]" /> : null}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
