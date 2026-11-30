import { createFileRoute } from "@tanstack/react-router";
import { DesktopCatalogResults } from "@/components/commerce/desktop-catalog-results";
import { MobileReferenceResults } from "@/components/commerce/mobile-reference-results";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/catalog/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} — HΛW¥Λ × GΛRH¥ TΞCH` },
      { name: "description", content: `Browse ${params.category} products in HΛW¥Λ × GΛRH¥ TΞCH.` },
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
      <MobileReferenceResults category={category} products={products} total={data?.total ?? products.length} />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DesktopCatalogResults
          products={products}
          total={data?.total ?? products.length}
          category={category}
          eyebrow={t("catalog.category")}
          title={category.replace(/-/g, " ")}
          description={ar
            ? "تصفح المنتجات المتاحة، وقارن الخيارات ورتب النتائج حسب السعر والتقييم."
            : "Browse available products, compare options and sort by price or rating."}
        />
      </div>
    </>
  );
}
