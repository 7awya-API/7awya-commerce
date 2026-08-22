import { createFileRoute } from "@tanstack/react-router";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHeader } from "@/components/common/page-header";
import { MobileReferenceCategories } from "@/components/commerce/mobile-reference-categories";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts } from "@/lib/api/catalog.functions";
import { getMarketExperience } from "@/lib/commerce/market-experience";

export const Route = createFileRoute("/catalog/")({
  head: () => ({
    meta: [
      { title: "Catalog — GT Marketplace by GARHY TECH" },
      {
        name: "description",
        content: "Browse the GT Marketplace catalog powered by WordPress and WooCommerce.",
      },
    ],
  }),
  loader: () => getCatalogProducts({ data: { limit: 24, offset: 0 } }),
  component: CatalogIndex,
});

function CatalogIndex() {
  const { products } = Route.useLoaderData();
  const { t, locale } = useLanguage();
  const copy = getMarketExperience(locale);

  return (
    <>
      <MobileReferenceCategories />

      <div className="mx-auto hidden max-w-7xl px-4 py-10 sm:px-6 md:block lg:px-8">
        <PageHeader eyebrow="GT Marketplace" title={t("catalog.title")} />
        <p className="mb-8 max-w-2xl text-sm leading-6 text-muted-foreground">
          {copy.universe.subtitle}
        </p>
        <ProductGrid products={products} emptySlots={12} />
      </div>
    </>
  );
}
