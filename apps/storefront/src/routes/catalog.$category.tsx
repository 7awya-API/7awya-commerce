import { createFileRoute } from "@tanstack/react-router";
import { ProductGrid } from "@/components/commerce/product-grid";
import { MobileReferenceResults } from "@/components/commerce/mobile-reference-results";
import { PageHeader } from "@/components/common/page-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/catalog/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} — GT Marketplace by GARHY TECH` },
      { name: "description", content: `Browse ${params.category} products in GT Marketplace.` },
    ],
  }),
  loader: ({ params }) =>
    getCatalogProducts({ data: { category: params.category, limit: 24, offset: 0 } }),
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const data = Route.useLoaderData() as { products: CatalogProduct[]; total: number } | undefined;
  const products = data?.products ?? [];
  const { t, lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <>
      <MobileReferenceResults category={category} products={products} />

      <div className="mx-auto hidden max-w-7xl px-4 py-10 sm:px-6 md:block lg:px-8">
        <PageHeader eyebrow={t("catalog.category")} title={category.replace(/-/g, " ")} />
        <p className="mb-8 max-w-2xl text-sm leading-6 text-muted-foreground">
          {ar
            ? "هذه الصفحة مرتبطة بفئة WooCommerce نفسها، وتبقى بطاقاتها فارغة حتى تضيف منتجات الفئة وصورها."
            : "This page is connected to the matching WooCommerce category and keeps its card layout ready until products and imagery are added."}
        </p>
        <ProductGrid products={products} emptySlots={8} />
      </div>
    </>
  );
}
