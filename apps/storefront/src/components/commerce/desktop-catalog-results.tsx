import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ProductGrid } from "@/components/commerce/product-grid";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

type SortMode = "featured" | "price-asc" | "price-desc" | "rating" | "reviews";

type FilterState = {
  offers: boolean;
  freeShipping: boolean;
  fastDelivery: boolean;
  topRated: boolean;
  brands: string[];
};

const EMPTY_FILTERS: FilterState = {
  offers: false,
  freeShipping: false,
  fastDelivery: false,
  topRated: false,
  brands: [],
};

export function DesktopCatalogResults({
  products,
  total,
  title,
  eyebrow,
  description,
  category,
}: {
  products: CatalogProduct[];
  total: number;
  title: string;
  eyebrow?: string;
  description?: string;
  category?: string;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const Back = arabic ? ChevronRight : ChevronLeft;
  const [sort, setSort] = useState<SortMode>("featured");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [loadedProducts, setLoadedProducts] = useState(products);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setLoadedProducts(products);
    setLoadError("");
  }, [products, category]);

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
      setLoadError(arabic ? "تعذر تحميل المزيد. حاول مرة أخرى." : "Could not load more products. Try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const brands = useMemo(
    () =>
      [...new Set(loadedProducts.map((product) => product.brand_name).filter((value): value is string => Boolean(value)))].sort(
        (a, b) => a.localeCompare(b, arabic ? "ar" : "en"),
      ),
    [loadedProducts, arabic],
  );

  const visible = useMemo(() => {
    const rows = loadedProducts.filter((product) => {
      if (filters.offers && !(product.compare_at_price && product.compare_at_price > product.price)) return false;
      if (filters.freeShipping && !product.free_shipping) return false;
      if (filters.fastDelivery && !product.fast_delivery) return false;
      if (filters.topRated && product.rating < 4) return false;
      if (filters.brands.length && !(product.brand_name && filters.brands.includes(product.brand_name))) return false;
      return true;
    });

    if (sort === "price-asc") rows.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") rows.sort((a, b) => b.price - a.price);
    if (sort === "rating") rows.sort((a, b) => b.rating - a.rating);
    if (sort === "reviews") rows.sort((a, b) => b.review_count - a.review_count);
    return rows;
  }, [loadedProducts, filters, sort]);

  const activeFilters =
    Number(filters.offers) +
    Number(filters.freeShipping) +
    Number(filters.fastDelivery) +
    Number(filters.topRated) +
    filters.brands.length;

  const update = (patch: Partial<FilterState>) =>
    setFilters((current) => ({ ...current, ...patch }));

  const toggleBrand = (brand: string) =>
    setFilters((current) => ({
      ...current,
      brands: current.brands.includes(brand)
        ? current.brands.filter((value) => value !== brand)
        : [...current.brands, brand],
    }));

  const sortOptions: Array<{ value: SortMode; label: string }> = [
    { value: "featured", label: arabic ? "الترتيب المقترح" : "Featured" },
    { value: "price-asc", label: arabic ? "السعر: من الأقل للأعلى" : "Price: low to high" },
    { value: "price-desc", label: arabic ? "السعر: من الأعلى للأقل" : "Price: high to low" },
    { value: "rating", label: arabic ? "الأعلى تقييمًا" : "Top rated" },
    { value: "reviews", label: arabic ? "الأكثر مراجعة" : "Most reviewed" },
  ];

  return (
    <section className="hidden md:block" data-desktop-catalog-results>
      <div className="mb-6 flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-brand">
              {arabic ? "الرئيسية" : "Home"}
            </Link>
            <Back className="h-3 w-3" aria-hidden />
            <Link to="/catalog" className="transition-colors hover:text-brand">
              {arabic ? "كل الأقسام" : "All categories"}
            </Link>
          </div>
          <PageHeader eyebrow={eyebrow} title={title} description={description} />
        </div>
        <div className="mt-10 flex shrink-0 items-center gap-3">
          <label htmlFor="catalog-sort" className="text-xs font-bold text-muted-foreground">
            {arabic ? "ترتيب حسب" : "Sort by"}
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortMode)}
            className="h-11 min-w-[190px] rounded-xl border border-hairline bg-card px-3 text-sm font-semibold text-foreground outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2" data-catalog-quick-filters aria-label={arabic ? "فلاتر سريعة" : "Quick filters"}>
        {([
          ["offers", arabic ? "عروض" : "Deals", filters.offers, () => update({ offers: !filters.offers })],
          ["freeShipping", arabic ? "شحن مجاني" : "Free shipping", filters.freeShipping, () => update({ freeShipping: !filters.freeShipping })],
          ["fastDelivery", arabic ? "توصيل سريع" : "Fast delivery", filters.fastDelivery, () => update({ fastDelivery: !filters.fastDelivery })],
          ["topRated", arabic ? "الأعلى تقييمًا" : "Top rated", filters.topRated, () => update({ topRated: !filters.topRated })],
        ] as const).map(([key, label, active, onClick]) => (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={`inline-flex min-h-9 items-center rounded-full border px-4 text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${active ? "border-brand bg-brand text-brand-foreground" : "border-hairline bg-card text-foreground hover:border-brand/40 hover:text-brand"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[248px_minmax(0,1fr)] items-start gap-6">
        <aside className="sticky top-36 rounded-2xl border border-hairline bg-card p-5" aria-label={arabic ? "فلاتر المنتجات" : "Product filters"}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-black">
              <SlidersHorizontal className="h-4 w-4 text-brand" aria-hidden />
              {arabic ? "تصفية النتائج" : "Filter results"}
            </h2>
            {activeFilters > 0 ? (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
              >
                <X className="h-3 w-3" aria-hidden />
                {arabic ? "مسح" : "Clear"}
              </button>
            ) : null}
          </div>

          <fieldset className="space-y-3 border-b border-hairline pb-5">
            <legend className="mb-3 text-xs font-extrabold text-foreground">
              {arabic ? "التوصيل والعروض" : "Delivery & offers"}
            </legend>
            {([
              ["offers", arabic ? "عروض وخصومات" : "Offers & discounts"],
              ["freeShipping", arabic ? "شحن مجاني" : "Free shipping"],
              ["fastDelivery", arabic ? "توصيل سريع" : "Fast delivery"],
              ["topRated", arabic ? "تقييم 4 نجوم فأعلى" : "Rated 4 stars & up"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                <input
                  type="checkbox"
                  checked={filters[key]}
                  onChange={(event) => update({ [key]: event.target.checked } as Partial<FilterState>)}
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
              <div className="max-h-64 space-y-3 overflow-y-auto pe-1">
                {brands.map((brand) => (
                  <label key={brand} className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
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

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between border-b border-hairline pb-3">
            <div>
              <h2 className="text-sm font-extrabold">{arabic ? "المنتجات" : "Products"}</h2>
              <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
                {arabic ? `عرض ${visible.length} من ${loadedProducts.length} محمّلًا · إجمالي ${total}` : `Showing ${visible.length} of ${loadedProducts.length} loaded · ${total} total`}
              </p>
            </div>
            {activeFilters > 0 ? (
              <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">
                {activeFilters} {arabic ? "فلاتر نشطة" : "active filters"}
              </span>
            ) : null}
          </div>
          {visible.length > 0 ? (
            <ProductGrid products={visible} emptySlots={0} priorityCount={4} />
          ) : (
            <EmptyState
              icon={<SlidersHorizontal className="h-6 w-6" />}
              title={arabic ? "لا توجد منتجات بهذه الفلاتر" : "No products match these filters"}
              description={arabic ? "عدّل خيارات التصفية أو امسحها لعرض نتائج أخرى." : "Adjust or clear your filters to see more products."}
              action={
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-brand-foreground transition hover:brightness-110"
                >
                  {arabic ? "مسح الفلاتر" : "Clear filters"}
                </button>
              }
            />
          )}
          {loadError ? (
            <p role="alert" className="mt-4 text-sm font-semibold text-destructive">{loadError}</p>
          ) : null}
          {canLoadMore ? (
            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={loadingMore}
                className="inline-flex h-11 min-w-52 items-center justify-center rounded-full border border-brand/35 bg-brand-soft px-6 text-sm font-extrabold text-brand transition hover:border-brand disabled:cursor-wait disabled:opacity-60"
              >
                {loadingMore
                  ? (arabic ? "جارٍ تحميل المنتجات…" : "Loading products…")
                  : (arabic ? "تحميل المزيد من المنتجات" : "Load more products")}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
