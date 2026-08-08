import { createFileRoute } from "@tanstack/react-router";
import { ProductCard } from "@/components/commerce/product-card";
import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { TrustSection } from "@/components/home/trust-section";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getHomePageData, toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function uniqueProducts(groups: CatalogProduct[][]): CatalogProduct[] {
  const seen = new Set<string>();
  const items: CatalogProduct[] = [];

  for (const product of groups.flat()) {
    if (seen.has(product.id)) continue;
    seen.add(product.id);
    items.push(product);
    if (items.length === 8) break;
  }

  return items;
}

function EmptyProductSlot() {
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-card shadow-sm" aria-hidden>
      <div className="aspect-square border-b border-hairline bg-surface" />
      <div className="space-y-3 p-4">
        <div className="h-2.5 w-2/5 rounded-full bg-muted" />
        <div className="h-3 w-4/5 rounded-full bg-muted" />
        <div className="h-3 w-3/5 rounded-full bg-muted" />
        <div className="pt-1">
          <div className="h-4 w-1/3 rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const { categories, bestSellers, newArrivals, recommended, trending } = Route.useLoaderData();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const catalog = uniqueProducts([bestSellers, newArrivals, recommended, trending]);

  return (
    <>
      <SiteHeader />

      <main className="min-h-screen bg-background">
        <Hero />

        <Categories categories={categories} />

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
                {ar ? "واجهة المنتجات" : "Storefront catalog"}
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                {ar ? "بطاقات جاهزة لمنتجاتك" : "Product cards ready for your catalog"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {ar
                  ? "عند عدم وجود منتجات أو صور، يبقى القالب نظيفًا وفارغًا. بمجرد إضافة المنتجات والصور في WooCommerce تظهر هنا تلقائيًا."
                  : "When products or images are missing, the layout stays clean and empty. Add products and imagery in WooCommerce and they populate here automatically."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {catalog.length > 0
              ? catalog.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={toProduct(product, lang)}
                    priority={index < 4}
                  />
                ))
              : Array.from({ length: 8 }, (_, index) => <EmptyProductSlot key={index} />)}
          </div>
        </section>

        <TrustSection />
      </main>

      <SiteFooter />
    </>
  );
}
