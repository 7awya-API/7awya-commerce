import { createFileRoute } from "@tanstack/react-router";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHeader } from "@/components/common/page-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/catalog/$category/$subcategory")({
  head: ({ params }) => ({
    meta: [{ title: `${params.subcategory} — GARHY Market by GARHY Market` }],
  }),
  loader: ({ params }) =>
    getCatalogProducts({ data: { category: params.subcategory, limit: 24, offset: 0 } }),
  component: SubcategoryPage,
});

function SubcategoryPage() {
  const { category, subcategory } = Route.useParams();
  const data = Route.useLoaderData() as { products: CatalogProduct[]; total: number } | undefined;
  const products = data?.products ?? [];
  const { lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader eyebrow={category.replace(/-/g, " ")} title={subcategory.replace(/-/g, " ")} />
      <p className="mb-8 max-w-2xl text-sm leading-6 text-muted-foreground">
        {ar
          ? "تُعرض منتجات هذه الفئة الفرعية من WooCommerce مباشرة، مع قالب بطاقات فارغ عند عدم وجود محتوى بعد."
          : "Products in this subcategory are loaded directly from WooCommerce, with a finished empty-card template when inventory is not available yet."}
      </p>
      <ProductGrid products={products} emptySlots={8} />
    </div>
  );
}
