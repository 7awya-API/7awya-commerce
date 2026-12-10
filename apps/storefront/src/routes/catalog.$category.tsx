import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { DesktopCatalogResults } from "@/components/commerce/desktop-catalog-results";
import { MobileReferenceResults } from "@/components/commerce/mobile-reference-results";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts, type CatalogProduct } from "@/lib/api/catalog.functions";
import {
  CATEGORY_VISUAL_ASSETS,
  getCategoryVisualKeyFromSlug,
} from "@/lib/commerce/category-visuals";

export const Route = createFileRoute("/catalog/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} — HΛW¥Λ STORE` },
      { name: "description", content: `Browse ${params.category} products in HΛW¥Λ STORE.` },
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
  const visualKey = getCategoryVisualKeyFromSlug(category);
  const categorySceneStyle = {
    "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[visualKey]}")`,
  } as CSSProperties;

  return (
    <>
      <MobileReferenceResults
        category={category}
        products={products}
        total={data?.total ?? products.length}
      />

      <div className="mx-auto hidden max-w-7xl px-4 py-10 sm:px-6 md:block lg:px-8">
        <section
          data-category-page-hero={visualKey}
          className="category-page-hero mb-8"
          style={categorySceneStyle}
        >
          <span className="relative z-10 text-[10px] font-black uppercase tracking-[.16em] text-orange-100">
            {t("catalog.category")} · HΛW¥Λ STORE
          </span>
          <h1 className="relative z-10 mt-3 text-3xl font-black capitalize text-white">
            {category.replace(/-/g, " ")}
          </h1>
          <p className="relative z-10 mt-3 max-w-2xl text-sm leading-7 text-white/85">
            {ar
              ? "تظهر هنا منتجات هذا القسم فور توفرها. تابعنا لتكون أول من يطّلع على المنتجات الجديدة."
              : "Products in this department appear here as soon as they are available. Check back soon for new arrivals."}
          </p>
        </section>
        <DesktopCatalogResults
          products={products}
          total={data?.total ?? products.length}
          category={category}
        />
      </div>
    </>
  );
}
