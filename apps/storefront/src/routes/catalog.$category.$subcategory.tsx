import { createFileRoute } from "@tanstack/react-router";
import { DesktopCatalogResults } from "@/components/commerce/desktop-catalog-results";
import { MobileReferenceResults } from "@/components/commerce/mobile-reference-results";
import { PageHeader } from "@/components/common/page-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/catalog/$category/$subcategory")({
  head: ({ params }) => ({
    meta: [{ title: `${params.subcategory} — HΛW¥Λ STORE` }],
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
      <div className="mx-auto hidden max-w-7xl px-4 py-10 sm:px-6 md:block lg:px-8">
        <PageHeader eyebrow={category.replace(/-/g, " ")} title={subcategory.replace(/-/g, " ")} />
        <p className="mb-8 max-w-2xl text-sm leading-6 text-muted-foreground">
          {ar
            ? "تظهر هنا منتجات هذه الفئة الفرعية فور توفرها."
            : "Products in this subcategory appear here as soon as they are available."}
        </p>
        <DesktopCatalogResults
          products={products}
          total={data?.total ?? products.length}
          category={subcategory}
        />
      </div>
    </>
  );
}
