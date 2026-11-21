import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductGrid } from "@/components/commerce/product-grid";
import { PageHeader } from "@/components/common/page-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";
import { formatCatalogSlug, isValidCatalogSlug } from "@/lib/commerce/catalog-slug";

export const Route = createFileRoute("/catalog/$category/$subcategory")({
  head: ({ params }) => {
    const categoryName = formatCatalogSlug(params.category);
    const subcategoryName = formatCatalogSlug(params.subcategory);
    const title = `${subcategoryName} in ${categoryName} | SUPER Store`;
    const description = `Browse ${subcategoryName} in ${categoryName} at SUPER Store. Compare available products, details and prices.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  loader: ({ params }) => {
    if (!isValidCatalogSlug(params.category) || !isValidCatalogSlug(params.subcategory)) {
      throw notFound();
    }
    return getCatalogProducts({ data: { category: params.subcategory, limit: 24, offset: 0 } });
  },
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
      <PageHeader eyebrow={formatCatalogSlug(category)} title={formatCatalogSlug(subcategory)} />
      <p className="mb-8 max-w-2xl text-sm leading-6 text-muted-foreground">
        {ar
          ? "تظهر هنا منتجات هذه الفئة الفرعية فور توفرها."
          : "Products in this subcategory appear here as soon as they are available."}
      </p>
      <ProductGrid products={products} emptySlots={8} />
    </div>
  );
}
