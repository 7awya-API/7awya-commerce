import { createFileRoute } from "@tanstack/react-router";
import { BadgePercent } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/admin/flash-deals")({
  head: () => ({ meta: [{ title: "Admin — Promotions — GARHY«GT»TECH" }] }),
  component: PromotionsAuthorityPage,
});

function PromotionsAuthorityPage() {
  const { t, lang } = useLanguage();

  return (
    <div>
      <PageHeader eyebrow={t("admin.title")} title={t("admin.flashDeals")} />
      <FadeIn>
        <EmptyState
          icon={<BadgePercent className="h-6 w-6" />}
          title={
            lang === "ar"
              ? "العروض التجارية تُدار من WooCommerce"
              : "Commerce promotions are managed in WooCommerce"
          }
          description={
            lang === "ar"
              ? "أي سعر مخفّض أو عرض يؤثر في التجارة يجب أن يأتي من WooCommerce. لا يستخدم المتجر جدول عروض مستقلًا في Supabase."
              : "Any discount or promotion that affects commerce must originate in WooCommerce. The storefront does not use a parallel Supabase deals table."
          }
        />
      </FadeIn>
    </div>
  );
}
