import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { pageTitle } from "@/lib/brand";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/account/notifications")({
  head: () => ({ meta: [{ title: pageTitle("Notifications") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t("account.title")} title={t("account.notifications")} />
      <EmptyState
        icon={<Bell className="h-6 w-6" />}
        title={t("common.empty")}
        description={t("common.noDataYet")}
      />
    </div>
  );
}
