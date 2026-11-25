import { createFileRoute } from "@tanstack/react-router";
import { Tags } from "lucide-react";

import { pageTitle } from "@/lib/brand";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/admin/brands")({
  head: () => ({ meta: [{ title: pageTitle("Admin — Brands") }] }),
  component: BrandsAuthorityPage,
});

function BrandsAuthorityPage() {
  const { t, lang } = useLanguage();

  return (
    <div>
      <PageHeader eyebrow={t("admin.title")} title={t("admin.brands")} />
      <FadeIn>
        <EmptyState
          icon={<Tags className="h-6 w-6" />}
          title={
            lang === "ar"
              ? "تتم إدارة العلامات التجارية من GARHY Native Commerce"
              : "Brands are managed in GARHY Native Commerce"
          }
          description={
            lang === "ar"
              ? "بيانات العلامات التجارية المعروضة في المتجر مصدرها جدول commerce_brands في GARHY Native Commerce فقط، ولا تُحرَّر من هذه الصفحة."
              : "Storefront brand data is sourced only from the commerce_brands table in GARHY Native Commerce; it is not edited from this page."
          }
        />
      </FadeIn>
    </div>
  );
}
