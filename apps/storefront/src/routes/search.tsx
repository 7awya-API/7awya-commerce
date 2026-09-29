import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search as SearchIcon } from "lucide-react";
import { type FormEvent } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ProductGrid } from "@/components/commerce/product-grid";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/hooks/use-language";
import { searchCatalogProducts } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{ title: "Search — GARHY Market" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.trim().slice(0, 120) : "",
  }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) =>
    deps.q.length >= 2
      ? searchCatalogProducts({ data: { query: deps.q } })
      : Promise.resolve({ products: [], unavailable: false }),
  component: SearchPage,
});

function SearchPage() {
  const { t, locale } = useLanguage();
  const { q } = Route.useSearch();
  const { products, unavailable } = Route.useLoaderData();
  const navigate = useNavigate();
  const arabic = locale.startsWith("ar");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("q") || "")
      .trim()
      .slice(0, 120);
    void navigate({ to: "/search", search: { q: value } });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <PageHeader eyebrow="GARHY" title={t("nav.search")} />
          <form
            onSubmit={submit}
            role="search"
            className="relative mt-6 max-w-3xl"
          >
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <label htmlFor="store-search-query" className="sr-only">
              {t("nav.search")}
            </label>
            <Input
              key={q}
              id="store-search-query"
              name="q"
              maxLength={120}
              defaultValue={q}
              className="h-12 ps-10 pe-24"
              placeholder={t("common.search")}
            />
            <button
              type="submit"
              className="absolute end-1 top-1 grid min-h-10 place-items-center rounded-lg bg-brand px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {t("nav.search")}
            </button>
          </form>
          {q && !unavailable ? (
            <p role="status" className="my-6 text-sm text-muted-foreground">
              {arabic
                ? `${products.length} نتيجة لـ «${q}»`
                : `${products.length} results for “${q}”`}
            </p>
          ) : null}
          {unavailable ? (
            <div
              role="alert"
              className="mt-10 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {arabic
                ? "تعذر إكمال البحث الآن. حاول مجددًا."
                : "Search is unavailable right now. Please try again."}
            </div>
          ) : products.length ? (
            <ProductGrid products={products} emptySlots={0} priorityCount={0} />
          ) : (
            <div className="mt-10">
              <EmptyState
                title={
                  q
                    ? arabic
                      ? "لا توجد نتائج مطابقة"
                      : "No matching products"
                    : t("common.empty")
                }
                description={
                  q
                    ? arabic
                      ? "جرّب اسم منتج أو علامة تجارية أخرى."
                      : "Try another product or brand name."
                    : arabic
                      ? "اكتب اسم المنتج أو العلامة التجارية للبحث في الكتالوج المنشور."
                      : "Enter a product or brand name to search the published catalog."
                }
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
