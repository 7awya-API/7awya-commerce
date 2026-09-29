import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { getCustomerOrder } from "@/lib/api/customer-orders.functions";
import type { NativeCustomerOrder } from "@/lib/commerce/native-commerce.server";
import { useLanguage } from "@/hooks/use-language";

export const Route = createFileRoute("/_authenticated/account/orders/$id")({
  head: ({ params }) => ({
    meta: [{ title: `Order ${params.id} — GARHY Market` }],
  }),
  loader: async ({ params }) => {
    const number = Number(params.id);
    if (!Number.isSafeInteger(number) || number <= 0) return { order: null };
    return await getCustomerOrder({ data: { orderNumber: number } });
  },
  component: OrderTracking,
});

function OrderTracking() {
  const { id } = Route.useParams();
  const { order } = Route.useLoaderData() as unknown as {
    order: NativeCustomerOrder | null;
  };
  const { t, lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <div>
      <PageHeader eyebrow={`#${id}`} title={t("account.orderTracking")} />
      {order ? (
        <dl className="grid max-w-2xl gap-5 rounded-2xl border border-hairline bg-card p-6 shadow-soft sm:grid-cols-2 sm:p-8">
          <div>
            <dt className="text-sm text-muted-foreground">
              {ar ? "حالة الطلب" : "Order status"}
            </dt>
            <dd className="mt-1 font-semibold">{order.status}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">
              {ar ? "حالة الدفع" : "Payment status"}
            </dt>
            <dd className="mt-1 font-semibold">{order.paymentStatus}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">
              {ar ? "تاريخ الطلب" : "Order date"}
            </dt>
            <dd className="mt-1 font-semibold">
              {new Date(order.createdAt).toLocaleDateString(ar ? "ar" : "en")}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">
              {ar ? "الإجمالي" : "Total"}
            </dt>
            <dd className="mt-1 font-semibold">
              {new Intl.NumberFormat(ar ? "ar" : "en", {
                style: "currency",
                currency: order.currencyCode,
              }).format(order.total)}
            </dd>
          </div>
        </dl>
      ) : (
        <div
          role="status"
          className="max-w-2xl rounded-2xl border border-hairline bg-card p-6"
        >
          <p>
            {ar
              ? "هذا الطلب غير موجود في حسابك."
              : "This order was not found in your account."}
          </p>
          <Link
            to="/account/orders"
            className="mt-3 inline-block font-semibold text-brand underline"
          >
            {ar ? "العودة إلى طلباتي" : "Back to my orders"}
          </Link>
        </div>
      )}
    </div>
  );
}
