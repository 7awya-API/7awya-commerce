import { createFileRoute } from "@tanstack/react-router";
import { Tags } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/admin/brands")({
  head: () => ({ meta: [{ title: "Admin — Brands — GARHY«GT»TECH" }] }),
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
              ? "تتم إدارة العلامات التجارية من WooCommerce"
              : "Brands are managed in WooCommerce"
          }
          description={
            lang === "ar"
              ? "بيانات العلامات التجارية المعروضة في المتجر مصدرها WooCommerce فقط. تم إيقاف إدارة العلامات التجارية التجارية عبر Supabase."
              : "Storefront brand data is sourced only from WooCommerce. Supabase-based commerce brand administration is disabled."
          }
        />
      </FadeIn>
    </div>
  );
}
