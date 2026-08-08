import { createFileRoute } from "@tanstack/react-router";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHeader } from "@/components/common/page-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts } from "@/lib/api/catalog.functions";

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
  const { t, lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow="GT Marketplace" title={t("catalog.title")} />
      <p className="mb-8 max-w-2xl text-sm leading-6 text-muted-foreground">
        {ar
          ? "المنتجات هنا تأتي مباشرة من WooCommerce. قبل إضافة المنتجات، تظهر بطاقات فارغة ومنظمة جاهزة للمحتوى والصور."
          : "Products here come directly from WooCommerce. Until you add inventory, clean empty cards preserve the finished storefront layout."}
      </p>
      <ProductGrid products={products} emptySlots={12} />
    </div>
  );
}
