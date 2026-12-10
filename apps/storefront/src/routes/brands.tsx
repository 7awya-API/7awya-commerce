import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, Store } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogBrands } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/brands")({
  loader: () => getCatalogBrands(),
  head: () => ({
    meta: [
      { title: "Brands — HΛW¥Λ STORE" },
      {
        name: "description",
        content: "Explore brands currently listed in the HΛW¥Λ STORE catalog.",
      },
    ],
  }),
  component: BrandsPage,
});

function BrandsPage() {
  const brands = Route.useLoaderData();
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section
          className="relative isolate mx-auto mt-4 w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-[26px] border border-brand/20 px-5 py-8 sm:px-8 sm:py-10"
          style={{
            backgroundImage:
              "linear-gradient(110deg,rgba(5,10,18,.92),rgba(8,13,21,.72),rgba(36,23,15,.82)),url(/assets/banners/hawiya-boxy-terminal.svg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="relative z-10 max-w-2xl" dir={arabic ? "rtl" : "ltr"}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-black/30 px-3 py-1.5 text-[10px] font-black tracking-[.18em] text-orange-200">
              <BadgeCheck className="h-3.5 w-3.5" />
              HΛW¥Λ • BRAND DIRECTORY
            </span>
            <h1 className="mt-4 text-2xl font-black leading-tight text-white sm:text-4xl">
              {arabic ? "العلامات التجارية" : "Explore brands"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
              {arabic
                ? "علامات تجارية موجودة حاليًا في كتالوج HΛW¥Λ STORE. اختر علامة لعرض منتجاتها."
                : "Brands currently listed in HΛW¥Λ STORE. Choose a brand to find its products."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <PageHeader
            eyebrow={arabic ? "دليل العلامات" : "BRAND DIRECTORY"}
            title={arabic ? "كل العلامات المتاحة" : "Available brands"}
            description={
              arabic
                ? "تُعرض العلامات المسجلة في بيانات المتجر فقط."
                : "Only brands recorded in the store catalog are listed."
            }
          />
          {brands.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {brands.map((brand) => (
                <Link
                  key={brand.id}
                  to="/search"
                  search={{ q: brand.name, page: 1 }}
                  className="group flex min-h-36 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-hairline bg-card p-4 text-center shadow-[0_12px_30px_-28px_rgba(0,0,0,.8)] transition-[transform,border-color,box-shadow] hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-[0_18px_35px_-28px_rgba(255,118,33,.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                  aria-label={
                    arabic ? `تصفح منتجات ${brand.name}` : `Browse ${brand.name} products`
                  }
                >
                  <span className="relative grid h-16 w-24 place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#111a27] p-2">
                    <Store className="h-7 w-7 text-brand" aria-hidden="true" />
                    {brand.logo_url ? (
                      <img
                        src={brand.logo_url}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={(event) => {
                          event.currentTarget.hidden = true;
                        }}
                        className="absolute inset-0 h-full w-full bg-[#111a27] object-contain p-2"
                      />
                    ) : null}
                  </span>
                  <span className="text-sm font-extrabold text-foreground">{brand.name}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand">
                    {arabic ? "عرض المنتجات" : "View products"}
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                icon={<Store className="h-6 w-6" />}
                title={arabic ? "لا توجد علامات مسجلة بعد" : "No brands are listed yet"}
                description={
                  arabic
                    ? "ستظهر العلامات هنا بعد إضافتها إلى كتالوج المتجر."
                    : "Brands will appear here when they are added to the store catalog."
                }
              />
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
