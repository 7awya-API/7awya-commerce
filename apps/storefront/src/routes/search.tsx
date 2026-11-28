import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search as SearchIcon } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.trim().slice(0, 120) : "",
  }),
  loader: ({ location }) =>
    getCatalogProducts({
      data: { search: location.search.q || undefined, limit: 24, offset: 0 },
    }),
  head: () => ({ meta: [{ title: "Search — HΛW¥Λ × GΛRH¥ TΞCH" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { products, total } = Route.useLoaderData();
  const { lang } = useLanguage();
  const navigate = useNavigate({ from: "/search" });
  const arabic = lang === "ar";
  const [query, setQuery] = useState(q);

  useEffect(() => setQuery(q), [q]);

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
              eyebrow="HΛW¥Λ × GΛRH¥ TΞCH"
              title={arabic ? "نتائج البحث" : "Search results"}
              description={
                arabic
                  ? "ابحث داخل المنتجات المتاحة في كتالوج HΛW¥Λ."
                  : "Search the products currently available in the HΛW¥Λ catalog."
              }
            />
            <form
              onSubmit={submitSearch}
              role="search"
              className="flex flex-col gap-2 sm:flex-row"
            >
              <div className="relative min-w-0 flex-1">
                <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-12 ps-10"
                  placeholder={arabic ? "ابحث عن منتج أو علامة تجارية" : "Search products or brands"}
                  aria-label={arabic ? "عبارة البحث" : "Search query"}
                  maxLength={120}
                />
              </div>
              <Button type="submit" className="h-12 px-7">
                {arabic ? "بحث" : "Search"}
              </Button>
            </form>
          </div>

          <section className="mt-8" aria-live="polite" aria-busy={false}>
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
                {products.length > 0 ? (
                  <ProductGrid products={products} emptySlots={0} />
                ) : (
                  <EmptyState
                    icon={<SearchIcon className="h-6 w-6" />}
                    title={arabic ? "لا توجد نتائج مطابقة" : "No matching products"}
                    description={
                      arabic
                        ? "جرّب كلمة أخرى أو استخدم اسمًا أقصر للمنتج أو العلامة التجارية."
                        : "Try another term or use a shorter product or brand name."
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
                    ? "اكتب اسم المنتج أو العلامة التجارية ثم اضغط بحث لعرض النتائج المتاحة."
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
