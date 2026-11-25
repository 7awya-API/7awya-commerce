import { createFileRoute } from "@tanstack/react-router";
import { BadgePercent } from "lucide-react";

import { pageTitle } from "@/lib/brand";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/admin/flash-deals")({
  head: () => ({ meta: [{ title: pageTitle("Admin — Promotions") }] }),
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
              ? "العروض التجارية تُدار من GARHY Native Commerce"
              : "Commerce promotions are managed in GARHY Native Commerce"
          }
          description={
            lang === "ar"
              ? "أي سعر مخفّض يجب أن يُسجَّل في سعر المنتج (compare_at_price) داخل GARHY Native Commerce؛ لا يستخدم المتجر جدول عروض موازيًا."
              : "Any discount must be recorded on the product price (compare_at_price) in GARHY Native Commerce; the storefront does not use a parallel deals table."
          }
        />
      </FadeIn>
    </div>
  );
}
