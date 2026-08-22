import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  History,
  LoaderCircle,
  LockKeyhole,
  Plus,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import {
  fetchGtBalance,
  formatMinorBalance,
  requestGtBalanceTopUp,
  type GtBalanceSnapshot,
} from "@/lib/commerce/gt-balance";

export const Route = createFileRoute("/_authenticated/account/wallet")({
  head: () => ({ meta: [{ title: "GT Balance — GARHY«GT»TECH" }] }),
  component: WalletPage,
});

const INITIAL: GtBalanceSnapshot = {
  status: "unavailable",
  currency: null,
  availableMinor: null,
  fractionDigits: 3,
};

function WalletPage() {
  const { lang } = useLanguage();
  const { country } = useCountry();
  const arabic = lang === "ar";
  const [snapshot, setSnapshot] = useState<GtBalanceSnapshot>(INITIAL);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchGtBalance().then((next) => {
      if (!active) return;
      setSnapshot(next);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const fractionDigits = snapshot.status === "ready" ? snapshot.fractionDigits : 3;
  const divisor = 10 ** fractionDigits;
  const presets = useMemo(() => [5, 10, 20, 50], []);
  const formatted = formatMinorBalance(snapshot);
  const enabled = snapshot.status === "ready";

  const topUp = async (units: number) => {
    if (!enabled || !snapshot.currency) return;
    const amountMinor = Math.round(units * divisor);
    setSubmitting(units);
    setMessage(null);
    const result = await requestGtBalanceTopUp({ amountMinor, currency: snapshot.currency });
    setSubmitting(null);
    if (result.ok) {
      window.location.assign(result.checkoutUrl);
      return;
    }
    setMessage(
      arabic
        ? "تعذر بدء عملية الشحن الآمنة. لم تتم إضافة أي رصيد."
        : "Secure top-up could not be started. No balance was added.",
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={arabic ? "المالية" : "Finance"}
        title={arabic ? "رصيد GARHY" : "GARHY Balance"}
      />

      <section className="relative overflow-hidden rounded-3xl border border-blue-200/60 bg-gradient-to-br from-[#061426] via-[#0c294b] to-[#164d87] p-5 text-white shadow-[0_24px_60px_-34px_rgba(23,105,224,.8)] sm:p-7">
        <div
          className="absolute -end-16 -top-20 h-52 w-52 rounded-full bg-[#1769e0]/25 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-blue-100">
              <WalletCards className="h-4 w-4" aria-hidden />
              <span className="text-[10px] font-black uppercase tracking-[0.16em]">GT BALANCE</span>
            </div>
            <p className="mt-3 text-[11px] font-semibold text-blue-100/80">
              {arabic ? "الرصيد المتاح" : "Available balance"}
            </p>
            <p className="mt-1 font-display text-3xl font-black" dir="ltr" data-wallet-balance>
              {loading ? "…" : (formatted ?? "—")}
            </p>
            <p className="mt-2 max-w-lg text-[11px] leading-5 text-blue-100/80">
              {enabled
                ? arabic
                  ? "الرصيد يُقرأ من دفتر حسابات الخادم ولا يمكن تعديله من المتصفح."
                  : "Balance is read from the server ledger and cannot be edited by the browser."
                : arabic
                  ? "لم يتم ربط محرك الرصيد الآمن في هذه البيئة بعد؛ لذلك لا نعرض قيمة وهمية ولا نسمح بإضافة رصيد من الواجهة."
                  : "The secure balance engine is not connected in this environment, so no fake value or client-side credit is allowed."}
            </p>
          </div>
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-blue-100 ring-1 ring-white/15">
            {loading ? (
              <LoaderCircle className="h-6 w-6 animate-spin" aria-hidden />
            ) : (
              <ShieldCheck className="h-6 w-6" aria-hidden />
            )}
          </span>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <div className="rounded-3xl border border-hairline bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#1769e0]">
                {arabic ? "شحن الرصيد" : "Top up"}
              </p>
              <h2 className="mt-1 text-lg font-black">
                {arabic ? "اختر مبلغ الشحن" : "Choose a top-up amount"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {arabic
                  ? "لن يضاف أي رصيد إلا بعد تأكيد مزود الدفع للعملية من الخادم."
                  : "Credit is posted only after server-side payment confirmation."}
              </p>
            </div>
            <LockKeyhole className="h-5 w-5 shrink-0 text-[#1769e0]" aria-hidden />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4" data-wallet-topup-presets>
            {presets.map((units) => (
              <button
                key={units}
                type="button"
                disabled={!enabled || submitting !== null}
                onClick={() => void topUp(units)}
                className="group min-h-20 rounded-2xl border border-blue-100 bg-blue-50/50 p-3 text-center transition-[transform,border-color,background-color] hover:-translate-y-0.5 hover:border-[#1769e0]/35 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
              >
                <Plus className="mx-auto h-4 w-4 text-[#1769e0]" aria-hidden />
                <strong className="mt-1 block text-sm font-black" dir="ltr">
                  {snapshot.currency ?? country.currency} {units.toFixed(fractionDigits)}
                </strong>
                <span className="mt-1 block text-[9px] font-bold text-muted-foreground">
                  {submitting === units
                    ? arabic
                      ? "جارٍ فتح الدفع…"
                      : "Opening payment…"
                    : arabic
                      ? "شحن آمن"
                      : "Secure top-up"}
                </span>
              </button>
            ))}
          </div>

          {message ? (
            <p
              className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
              role="status"
            >
              {message}
            </p>
          ) : null}
        </div>

        <div className="rounded-3xl border border-hairline bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#1769e0]" aria-hidden />
            <h2 className="font-black">{arabic ? "سجل العمليات" : "Transactions"}</h2>
          </div>
          <div className="mt-5 grid min-h-40 place-items-center rounded-2xl border border-dashed border-hairline bg-surface/45 px-4 text-center">
            <div>
              <p className="text-sm font-bold">
                {arabic ? "لا توجد عمليات معروضة" : "No transactions to show"}
              </p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                {arabic
                  ? "سجل الخادم فقط هو المصدر المعتمد للعمليات المالية."
                  : "Only the server ledger is authoritative for financial transactions."}
              </p>
            </div>
          </div>
          <Button variant="outline" className="mt-4 w-full" disabled={!enabled}>
            {arabic ? "عرض كل العمليات" : "View all transactions"}
            <ArrowUpRight className="ms-2 h-4 w-4" aria-hidden />
          </Button>
        </div>
      </section>
    </div>
  );
}
