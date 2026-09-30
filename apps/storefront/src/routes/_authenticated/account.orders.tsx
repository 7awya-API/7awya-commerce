import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { listCustomerOrders } from "@/lib/api/customer-orders.functions";

export const Route = createFileRoute("/_authenticated/account/orders")({
  head: () => ({ meta: [{ title: "Orders — GARHY Market" }] }),
  loader: () => listCustomerOrders(),
  component: OrdersLayout,
});

function OrdersLayout() {
  const detail = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId === "/_authenticated/account/orders/$id"),
  });
  return detail ? <Outlet /> : <OrdersPage />;
}

function OrdersPage() {
  const { t, lang } = useLanguage();
  const orders = Route.useLoaderData();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t("account.title")} title={t("account.orders")} />
      {orders.length ? (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.orderNumber}>
              <Link
                to="/account/orders/$id"
                params={{ id: String(order.orderNumber) }}
                className="flex min-h-20 flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-card p-4 focus-visible:outline-2 focus-visible:outline-brand"
              >
                <span>
                  <strong className="block">#{order.orderNumber}</strong>
                  <span className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString(lang === "ar" ? "ar" : "en")}
                  </span>
                </span>
                <span className="text-sm">{order.status}</span>
                <strong>
                  {new Intl.NumberFormat(lang === "ar" ? "ar" : "en", {
                    style: "currency",
                    currency: order.currencyCode,
                  }).format(order.total)}
                </strong>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title={t("common.empty")}
          description={t("common.noDataYet")}
          action={
            <Button asChild>
              <Link to="/catalog">{lang === "ar" ? "ابدأ التسوق" : "Start shopping"}</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
