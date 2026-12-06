import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { ProductGrid } from "@/components/commerce/product-grid";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

type SortMode = "featured" | "price-asc" | "price-desc" | "rating" | "reviews";

type CatalogFilters = {
  offers: boolean;
  freeShipping: boolean;
  fastDelivery: boolean;
  topRated: boolean;
  brands: string[];
};

const EMPTY_FILTERS: CatalogFilters = {
  offers: false,
  freeShipping: false,
  fastDelivery: false,
  topRated: false,
  brands: [],
};

export function DesktopCatalogResults({
  products,
  total,
  category,
}: {
  products: CatalogProduct[];
  total: number;
  category?: string;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const Back = arabic ? ChevronRight : ChevronLeft;
  const [loadedProducts, setLoadedProducts] = useState(products);
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortMode>("featured");
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setLoadedProducts(products);
    setFilters(EMPTY_FILTERS);
    setSort("featured");
    setLoadError("");
  }, [products, category]);

  const canLoadMore = loadedProducts.length < total;
  const brands = useMemo(
    () =>
      [
        ...new Set(
          loadedProducts
            .map((product) => product.brand_name)
            .filter((brand): brand is string => Boolean(brand)),
        ),
      ].sort((a, b) => a.localeCompare(b, arabic ? "ar" : "en")),
    [loadedProducts, arabic],
  );

  const visibleProducts = useMemo(() => {
    const result = loadedProducts.filter((product) => {
      if (
        filters.offers &&
        !(product.compare_at_price !== null && product.compare_at_price > product.price)
      ) {
        return false;
      }
      if (filters.freeShipping && !product.free_shipping) return false;
      if (filters.fastDelivery && !product.fast_delivery) return false;
      if (filters.topRated && product.rating < 4) return false;
      if (filters.brands.length && !filters.brands.includes(product.brand_name ?? "")) {
        return false;
      }
      return true;
    });

    if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);
    if (sort === "reviews") result.sort((a, b) => b.review_count - a.review_count);
    return result;
  }, [loadedProducts, filters, sort]);

  const activeFilterCount =
    Number(filters.offers) +
    Number(filters.freeShipping) +
    Number(filters.fastDelivery) +
    Number(filters.topRated) +
    filters.brands.length;

  const update = (patch: Partial<CatalogFilters>) =>
    setFilters((current) => ({ ...current, ...patch }));

  const toggleBrand = (brand: string) =>
    setFilters((current) => ({
      ...current,
      brands: current.brands.includes(brand)
        ? current.brands.filter((item) => item !== brand)
        : [...current.brands, brand],
    }));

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

  const sortOptions: Array<{ value: SortMode; label: string }> = [
    { value: "featured", label: arabic ? "الترتيب المقترح" : "Featured" },
    { value: "price-asc", label: arabic ? "السعر: من الأقل للأعلى" : "Price: low to high" },
    { value: "price-desc", label: arabic ? "السعر: من الأعلى للأقل" : "Price: high to low" },
    { value: "rating", label: arabic ? "الأعلى تقييمًا" : "Top rated" },
    { value: "reviews", label: arabic ? "الأكثر مراجعة" : "Most reviewed" },
  ];

  return (
    <section className="hidden md:block" data-desktop-catalog-results>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <nav
          aria-label={arabic ? "مسار التصفح" : "Breadcrumb"}
          className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"
          dir={arabic ? "rtl" : "ltr"}
        >
          <Link to="/" className="transition-colors hover:text-brand">
            {arabic ? "الرئيسية" : "Home"}
          </Link>
          <Back className="h-3 w-3" aria-hidden="true" />
          <Link to="/catalog" className="transition-colors hover:text-brand">
            {arabic ? "كل الأقسام" : "All categories"}
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <label htmlFor="desktop-catalog-sort" className="text-xs font-bold text-muted-foreground">
            {arabic ? "ترتيب حسب" : "Sort by"}
          </label>
          <select
            id="desktop-catalog-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortMode)}
            className="h-11 min-w-48 rounded-xl border border-hairline bg-card px-3 text-sm font-semibold text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        className="mb-5 flex flex-wrap gap-2"
        aria-label={arabic ? "فلاتر سريعة" : "Quick filters"}
      >
        {(
          [
            ["offers", arabic ? "عروض" : "Offers", filters.offers],
            ["freeShipping", arabic ? "شحن مجاني" : "Free shipping", filters.freeShipping],
            ["fastDelivery", arabic ? "توصيل سريع" : "Fast delivery", filters.fastDelivery],
            ["topRated", arabic ? "الأعلى تقييمًا" : "Top rated", filters.topRated],
          ] as const
        ).map(([key, label, active]) => (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => update({ [key]: !active } as Partial<CatalogFilters>)}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              active
                ? "border-brand bg-brand text-brand-foreground"
                : "border-hairline bg-card text-foreground hover:border-brand/40 hover:text-brand"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[248px_minmax(0,1fr)] items-start gap-6">
        <aside
          className="sticky top-36 rounded-2xl border border-hairline bg-card p-5"
          aria-label={arabic ? "فلاتر المنتجات" : "Product filters"}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-black">
              <SlidersHorizontal className="h-4 w-4 text-brand" aria-hidden="true" />
              {arabic ? "تصفية النتائج" : "Filter results"}
            </h2>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="text-xs font-bold text-brand hover:underline"
              >
                {arabic ? "مسح الفلاتر" : "Clear filters"}
              </button>
            ) : null}
          </div>

          <fieldset className="space-y-3 border-b border-hairline pb-5">
            <legend className="mb-3 text-xs font-extrabold text-foreground">
              {arabic ? "التوصيل والعروض" : "Delivery and offers"}
            </legend>
            {(
              [
                ["offers", arabic ? "عروض وأسعار مخفضة" : "Offers and reduced prices"],
                ["freeShipping", arabic ? "شحن مجاني" : "Free shipping"],
                ["fastDelivery", arabic ? "توصيل سريع" : "Fast delivery"],
                ["topRated", arabic ? "تقييم 4 نجوم فأعلى" : "Rated 4 stars and up"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <input
                  type="checkbox"
                  checked={filters[key]}
                  onChange={(event) =>
                    update({ [key]: event.target.checked } as Partial<CatalogFilters>)
                  }
                  className="h-4 w-4 rounded border-input accent-[var(--brand)]"
                />
                {label}
              </label>
            ))}
          </fieldset>

          {brands.length > 0 ? (
            <fieldset className="mt-5 space-y-3">
              <legend className="mb-3 text-xs font-extrabold text-foreground">
                {arabic ? "العلامة التجارية" : "Brand"}
              </legend>
              <div className="max-h-64 space-y-2 overflow-y-auto pe-1">
                {brands.map((brand) => (
                  <label
                    key={brand}
                    className="flex min-h-10 cursor-pointer items-center gap-3 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={filters.brands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="h-4 w-4 rounded border-input accent-[var(--brand)]"
                    />
                    <span className="min-w-0 truncate">{brand}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
        </aside>

        <div className="min-w-0" aria-live="polite" aria-busy={loadingMore}>
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-hairline pb-3">
            <div>
              <h2 className="text-sm font-extrabold">{arabic ? "المنتجات" : "Products"}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {arabic
                  ? `عرض ${visibleProducts.length} من ${loadedProducts.length} محمّل · الإجمالي ${total}`
                  : `Showing ${visibleProducts.length} of ${loadedProducts.length} loaded · ${total} total`}
              </p>
            </div>
            {activeFilterCount > 0 ? (
              <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">
                {activeFilterCount} {arabic ? "فلاتر نشطة" : "active filters"}
              </span>
            ) : null}
          </div>

          {visibleProducts.length > 0 ? (
            <ProductGrid products={visibleProducts} emptySlots={0} priorityCount={4} />
          ) : (
            <EmptyState
              icon={<SlidersHorizontal className="h-6 w-6" />}
              title={arabic ? "لا توجد منتجات بهذه الفلاتر" : "No products match these filters"}
              description={
                arabic
                  ? "عدّل خيارات التصفية أو امسحها لعرض نتائج أخرى."
                  : "Adjust or clear the filters to see other products."
              }
              action={
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="h-11 rounded-full bg-brand px-5 text-sm font-bold text-brand-foreground"
                >
                  {arabic ? "مسح الفلاتر" : "Clear filters"}
                </button>
              }
            />
          )}

          {loadError ? (
            <p role="alert" className="mt-4 text-sm font-semibold text-destructive">
              {loadError}
            </p>
          ) : null}

          {canLoadMore ? (
            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={loadingMore}
                className="inline-flex h-11 min-w-52 items-center justify-center rounded-full border border-brand/35 bg-brand-soft px-6 text-sm font-extrabold text-brand transition hover:border-brand disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45"
              >
                {loadingMore
                  ? arabic
                    ? "جارٍ تحميل المنتجات…"
                    : "Loading products…"
                  : arabic
                    ? "تحميل المزيد من المنتجات"
                    : "Load more products"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
