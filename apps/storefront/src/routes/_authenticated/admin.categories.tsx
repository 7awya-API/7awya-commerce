import { createFileRoute } from "@tanstack/react-router";
import { FolderTree } from "lucide-react";

import { pageTitle } from "@/lib/brand";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  head: () => ({ meta: [{ title: pageTitle("Admin — Categories") }] }),
  component: CategoriesAuthorityPage,
});

function CategoriesAuthorityPage() {
  const { t, lang } = useLanguage();

  return (
    <div>
      <PageHeader eyebrow={t("admin.title")} title={t("admin.categories")} />
      <FadeIn>
        <EmptyState
          icon={<FolderTree className="h-6 w-6" />}
          title={
            lang === "ar"
              ? "تتم إدارة الفئات من GARHY Native Commerce"
              : "Categories are managed in GARHY Native Commerce"
          }
          description={
            lang === "ar"
              ? "تصنيفات المتجر تأتي مباشرة من جدول commerce_categories في GARHY Native Commerce، ولا تُحرَّر من هذه الصفحة."
              : "Store categories come directly from the commerce_categories table in GARHY Native Commerce and are not edited from this page."
          }
        />
      </FadeIn>
    </div>
  );
}
