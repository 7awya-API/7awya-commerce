import { createFileRoute } from "@tanstack/react-router";
import { DesktopCatalogResults } from "@/components/commerce/desktop-catalog-results";
import { MobileReferenceResults } from "@/components/commerce/mobile-reference-results";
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
    <>
      <MobileReferenceResults
        category={subcategory}
        products={products}
        total={data?.total ?? products.length}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DesktopCatalogResults
          products={products}
          total={data?.total ?? products.length}
          category={subcategory}
          eyebrow={category.replace(/-/g, " ")}
          title={subcategory.replace(/-/g, " ")}
          description={ar
            ? "تصفح الخيارات المتاحة في هذه الفئة الفرعية."
            : "Browse the currently available products in this subcategory."}
        />
      </div>
    </>
  );
}
