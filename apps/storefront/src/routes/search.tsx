import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search as SearchIcon } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ProductGrid } from "@/components/commerce/product-grid";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.trim().slice(0, 120) : "",
  }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) =>
    getCatalogProducts({
      data: { search: deps.q || undefined, limit: 24, offset: 0 },
    }),
  head: () => ({ meta: [{ title: "Search — HΛW¥Λ STORE" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const data = Route.useLoaderData();
  const { products, total } = data;
  const { lang } = useLanguage();
  const navigate = useNavigate({ from: "/search" });
  const arabic = lang === "ar";
  const [query, setQuery] = useState(q);
  const [loadedProducts, setLoadedProducts] = useState<CatalogProduct[]>(products);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => setQuery(q), [q]);
  useEffect(() => {
    setLoadedProducts(products);
    setLoadError("");
  }, [products, q]);

  const canLoadMore = loadedProducts.length < total;
  const loadMore = async () => {
    if (loadingMore || !canLoadMore) return;
    setLoadingMore(true);
    setLoadError("");
    try {
      const nextPage = await getCatalogProducts({
        data: { search: q || undefined, limit: 24, offset: loadedProducts.length },
      });
      setLoadedProducts((current) => {
        const ids = new Set(current.map((product) => product.id));
        return [...current, ...nextPage.products.filter((product) => !ids.has(product.id))];
      });
    } catch {
      setLoadError(
        arabic ? "تعذر تحميل المزيد من النتائج." : "Could not load more search results.",
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextQuery = query.trim().slice(0, 120);
    void navigate({ search: { q: nextQuery } });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <PageHeader
              eyebrow="HΛW¥Λ STORE"
              title={arabic ? "نتائج البحث" : "Search results"}
              description={
                arabic
                  ? "ابحث داخل المنتجات المسجلة في كتالوج HΛW¥Λ."
                  : "Search products recorded in the HΛW¥Λ catalog."
              }
            />
            <form onSubmit={submitSearch} role="search" className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <SearchIcon
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-12 ps-10"
                  placeholder={
                    arabic ? "ابحث عن منتج أو علامة تجارية" : "Search products or brands"
                  }
                  aria-label={arabic ? "عبارة البحث" : "Search query"}
                  maxLength={120}
                />
              </div>
              <Button type="submit" className="h-12 min-h-11 px-7">
                {arabic ? "بحث" : "Search"}
              </Button>
            </form>
          </div>

          <section className="mt-8" aria-live="polite">
            {q ? (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">
                    {arabic ? "نتائج:" : "Results for:"} <span className="text-brand">{q}</span>
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {total} {arabic ? "منتج" : "products"}
                  </p>
                </div>
                {loadedProducts.length > 0 ? (
                  <>
                    <ProductGrid products={loadedProducts} emptySlots={0} />
                    {loadError ? (
                      <p role="alert" className="mt-4 text-sm font-semibold text-destructive">
                        {loadError}
                      </p>
                    ) : null}
                    {canLoadMore ? (
                      <div className="mt-7 flex justify-center">
                        <Button
                          type="button"
                          onClick={() => void loadMore()}
                          disabled={loadingMore}
                          variant="outline"
                          className="h-11 min-w-52 rounded-full border-brand/35 bg-brand-soft font-extrabold text-brand hover:border-brand disabled:opacity-60"
                        >
                          {loadingMore
                            ? arabic
                              ? "جارٍ تحميل النتائج…"
                              : "Loading results…"
                            : arabic
                              ? "تحميل المزيد من النتائج"
                              : "Load more results"}
                        </Button>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <EmptyState
                    icon={<SearchIcon className="h-6 w-6" />}
                    title={arabic ? "لا توجد نتائج مطابقة" : "No matching products"}
                    description={
                      arabic
                        ? "جرّب كلمة أخرى أو اسمًا أقصر للمنتج أو العلامة التجارية."
                        : "Try another term or a shorter product or brand name."
                    }
                  />
                )}
              </>
            ) : (
              <EmptyState
                icon={<SearchIcon className="h-6 w-6" />}
                title={arabic ? "ابدأ البحث" : "Start searching"}
                description={
                  arabic
                    ? "اكتب اسم المنتج أو العلامة التجارية ثم اضغط بحث لعرض النتائج."
                    : "Enter a product or brand name, then search to see matching catalog items."
                }
              />
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
