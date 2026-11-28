import { createFileRoute } from "@tanstack/react-router";
import { DesktopCatalogResults } from "@/components/commerce/desktop-catalog-results";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/catalog/$category/$subcategory")({
  head: ({ params }) => ({
    meta: [{ title: `${params.subcategory} — HΛW¥Λ × GΛRH¥ TΞCH` }],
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
    <DesktopCatalogResults
      products={products}
      total={data?.total ?? products.length}
      eyebrow={category.replace(/-/g, " ")}
      title={subcategory.replace(/-/g, " ")}
      description={ar
        ? "تصفح الخيارات المتاحة في هذه الفئة الفرعية."
        : "Browse the currently available products in this subcategory."}
    />
  );
}
