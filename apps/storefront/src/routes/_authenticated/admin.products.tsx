import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/admin/products")({
  head: () => ({ meta: [{ title: "Admin — Products — GARHY«GT»TECH" }] }),
  component: ProductsAuthorityPage,
});

function ProductsAuthorityPage() {
  const { t, lang } = useLanguage();

  return (
    <div>
      <PageHeader eyebrow={t("admin.title")} title={t("admin.inventory")} />
      <FadeIn>
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title={
            lang === "ar"
              ? "تتم إدارة المنتجات من WooCommerce"
              : "Products are managed in WooCommerce"
          }
          description={
            lang === "ar"
              ? "WooCommerce هو المصدر الوحيد المعتمد للمنتجات والأسعار والمخزون. تم تعطيل أي إدارة موازية لهذه البيانات داخل Supabase."
              : "WooCommerce is the only authoritative source for products, prices, and inventory. Parallel commerce administration in Supabase is disabled."
          }
        />
      </FadeIn>
    </div>
  );
}
