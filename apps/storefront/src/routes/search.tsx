import { createFileRoute } from "@tanstack/react-router";
import { Search as SearchIcon } from "lucide-react";
import { z } from "zod";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ProductCard } from "@/components/commerce/product-card";
import { useLanguage } from "@/hooks/use-language";
import { toProduct } from "@/lib/api/catalog.functions";
import { searchCatalogProducts } from "@/lib/api/search.functions";

const searchSchema = z.object({
  query: z.string().catch("").transform((value) => value.trim().slice(0, 120)),
  page: z.coerce.number().int().min(1).max(100).catch(1),
});

export const Route = createFileRoute("/search")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ query: search.query, page: search.page }),
  loader: async ({ deps }) => {
    if (!deps.query) return { products: [], total: 0, page: deps.page };
    return searchCatalogProducts({
      data: { query: deps.query, page: deps.page, perPage: 24 },
    });
  },
  head: ({ match }) => {
    const query = match.search.query;
    return {
      meta: [
        {
          title: query ? `${query} — GT Marketplace` : "Search — GT Marketplace",
        },
        {
          name: "robots",
          content: query ? "noindex, follow" : "noindex, follow",
        },
      ],
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const { lang } = useLanguage();
  const search = Route.useSearch();
  const result = Route.useLoaderData();
  const ar = lang === "ar";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1" id="main-content">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
              {ar ? "بحث GT Marketplace" : "GT Marketplace Search"}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              {search.query
                ? ar
                  ? `نتائج البحث عن «${search.query}»`
                  : `Results for “${search.query}”`
                : ar
                  ? "ابحث في المتجر"
                  : "Search the store"}
            </h1>
          </div>

          <form action="/search" method="get" role="search" className="mx-auto mt-7 max-w-3xl">
            <div className="relative flex h-14 items-center rounded-full border border-hairline bg-card shadow-soft focus-within:border-gold/60">
              <SearchIcon className="pointer-events-none absolute start-5 h-4 w-4 text-muted-foreground" />
              <input
                name="query"
                defaultValue={search.query}
                required
                maxLength={120}
                autoComplete="off"
                className="h-full w-full bg-transparent ps-12 pe-28 text-sm outline-none"
                placeholder={ar ? "ابحث عن منتج أو علامة تجارية" : "Search products or brands"}
                aria-label={ar ? "عبارة البحث" : "Search query"}
              />
              <button
                type="submit"
                className="absolute end-1.5 inline-flex h-11 min-w-24 items-center justify-center rounded-full bg-brand px-5 text-sm font-bold text-brand-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {ar ? "بحث" : "Search"}
              </button>
            </div>
          </form>

          {!search.query ? (
            <div className="mx-auto mt-12 max-w-2xl rounded-3xl border border-dashed border-hairline bg-surface px-6 py-12 text-center">
              <SearchIcon className="mx-auto h-8 w-8 text-gold" aria-hidden />
              <h2 className="mt-3 font-display text-lg font-bold">
                {ar ? "ابدأ بكتابة ما تبحث عنه" : "Start with a product or keyword"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {ar
                  ? "سيتم جلب النتائج مباشرة من كتالوج WooCommerce الخاص بالمتجر."
                  : "Results are retrieved directly from the store’s WooCommerce catalog."}
              </p>
            </div>
          ) : result.products.length === 0 ? (
            <div className="mx-auto mt-12 max-w-2xl rounded-3xl border border-dashed border-hairline bg-surface px-6 py-12 text-center">
              <SearchIcon className="mx-auto h-8 w-8 text-gold" aria-hidden />
              <h2 className="mt-3 font-display text-lg font-bold">
                {ar ? "لم نجد منتجات مطابقة" : "No matching products found"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {ar
                  ? "جرّب عبارة بحث أقصر أو اسم المنتج أو العلامة التجارية."
                  : "Try a shorter query, product name, or brand name."}
              </p>
            </div>
          ) : (
            <>
              <div className="mt-10 flex items-center justify-between gap-4 border-b border-hairline pb-4">
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {ar ? `${result.total} نتيجة` : `${result.total} results`}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {result.products.map((catalogProduct, index) => (
                  <ProductCard
                    key={catalogProduct.id}
                    product={toProduct(catalogProduct, lang)}
                    gallery={catalogProduct.gallery_urls}
                    priority={index < 4}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
