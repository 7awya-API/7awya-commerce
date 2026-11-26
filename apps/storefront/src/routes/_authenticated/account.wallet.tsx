import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownToLine,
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
import { Input } from "@/components/ui/input";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import {
  fetchGtBalance,
  formatMinorBalance,
  requestGtBalanceTopUp,
  requestGtBalanceWithdrawal,
  type GtBalanceSnapshot,
} from "@/lib/commerce/gt-balance";
import { GT_BALANCE_POLICY } from "@/lib/commerce/gt-balance-policy";

export const Route = createFileRoute("/_authenticated/account/wallet")({
  head: () => ({ meta: [{ title: "HΛW¥Λ Wallet — HΛW¥Λ × GΛRH¥ TΞCH" }] }),
  component: WalletPage,
});

const INITIAL: GtBalanceSnapshot = {
  status: "unavailable",
  marketCode: null,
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
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawalUnits, setWithdrawalUnits] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [withdrawalMessage, setWithdrawalMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSnapshot(INITIAL);
    void fetchGtBalance({ marketCode: country.code, currency: country.currency }).then((next) => {
      if (!active) return;
      setSnapshot(next);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [country.code, country.currency]);

  const fractionDigits = snapshot.status === "ready" ? snapshot.fractionDigits : 3;
  const divisor = 10 ** fractionDigits;
  const presets = useMemo(() => [5, 10, 20, 50], []);
  const formatted = formatMinorBalance(snapshot);
  const enabled = snapshot.status === "ready";
  const availableMinor = enabled ? (snapshot.availableMinor ?? 0) : 0;

  const topUp = async (units: number) => {
    if (!enabled || !snapshot.currency || !snapshot.marketCode) return;
    const amountMinor = Math.round(units * divisor);
    setSubmitting(units);
    setMessage(null);
    const result = await requestGtBalanceTopUp({
      amountMinor,
      marketCode: snapshot.marketCode,
      currency: snapshot.currency,
    });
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

  const withdraw = async () => {
    if (!enabled || !snapshot.currency || !snapshot.marketCode) return;
    const units = Number(withdrawalUnits);
    const amountMinor = Math.round(units * divisor);
    if (!Number.isFinite(units) || units <= 0 || amountMinor > availableMinor) {
      setWithdrawalMessage(
        arabic
          ? "أدخل مبلغًا صالحًا لا يتجاوز الرصيد المتاح."
          : "Enter a valid amount that does not exceed the available balance.",
      );
      return;
    }

    setWithdrawing(true);
    setWithdrawalMessage(null);
    const result = await requestGtBalanceWithdrawal({
      amountMinor,
      marketCode: snapshot.marketCode,
      currency: snapshot.currency,
    });
    setWithdrawing(false);

    if (result.ok) {
      setWithdrawalUnits("");
      setWithdrawalMessage(
        arabic
          ? `تم استلام طلب السحب للمراجعة. المرجع: ${result.requestId}`
          : `Withdrawal request received for review. Reference: ${result.requestId}`,
      );
      return;
    }

    setWithdrawalMessage(
      arabic
        ? "تعذر إنشاء طلب السحب الآمن. لم يتم خصم أي رصيد من المتصفح."
        : "Secure withdrawal request could not be created. No browser-side deduction occurred.",
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={arabic ? "المالية" : "Finance"}
        title={arabic ? "محفظة HΛW¥Λ" : "HΛW¥Λ Wallet"}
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
              <span className="text-[10px] font-black uppercase tracking-[0.16em]">
                HΛW¥Λ WALLET
              </span>
            </div>
            <p className="mt-3 text-[11px] font-semibold text-blue-100/80">
              {arabic ? `الرصيد المتاح — ${country.nameAr}` : `Available balance — ${country.name}`}
            </p>
            <p className="mt-1 font-display text-3xl font-black" dir="ltr" data-wallet-balance>
              {loading ? "…" : (formatted ?? "—")}
            </p>
            <p className="mt-2 max-w-lg text-[11px] leading-5 text-blue-100/80">
              {enabled
                ? arabic
                  ? "هذا رصيد مستقل بعملة السوق الحالية ويُقرأ من دفتر حسابات الخادم فقط."
                  : "This is a market-specific balance in the active market currency, read only from the server ledger."
                : arabic
                  ? "لم يتم ربط محرك الرصيد الآمن في هذه البيئة بعد؛ لذلك لا نعرض قيمة وهمية ولا نسمح بحركات مالية من الواجهة."
                  : "The secure balance engine is not connected in this environment, so no fake value or browser-side money movement is allowed."}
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

      <section
        className="grid gap-2 rounded-2xl border border-hairline bg-card p-3 sm:grid-cols-4"
        data-wallet-policy
      >
        {[
          arabic ? "رصيد مستقل بعملة كل دولة" : "Separate balance per market currency",
          arabic ? "متاح للشراء والسحب" : "Purchases and withdrawals allowed",
          arabic ? "الاسترداد لطريقة الدفع الأصلية" : "Refunds return to original payment method",
          arabic ? "الرصيد لا تنتهي صلاحيته" : "Balance does not expire",
        ].map((label) => (
          <div
            key={label}
            className="rounded-xl bg-blue-50/55 px-3 py-2 text-[10px] font-bold leading-5 text-slate-700"
          >
            {label}
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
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
                  {country.currency} {units.toFixed(fractionDigits)}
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

        <div
          className="rounded-3xl border border-hairline bg-card p-5 sm:p-6"
          data-wallet-withdrawal
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#1769e0]">
                {arabic ? "سحب الرصيد" : "Withdraw"}
              </p>
              <h2 className="mt-1 text-lg font-black">
                {arabic ? "طلب سحب آمن" : "Secure withdrawal request"}
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {arabic
                  ? "السحب متاح وفق سياسة المتجر، لكن التنفيذ النهائي يتم من الخادم بعد التحقق المطلوب ولا يتم من المتصفح مباشرة."
                  : "Withdrawals are allowed by store policy, but final payout is server-side after required verification and never directly from the browser."}
              </p>
            </div>
            <ArrowDownToLine className="h-5 w-5 shrink-0 text-[#1769e0]" aria-hidden />
          </div>

          <div className="mt-5 flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Input
                inputMode="decimal"
                value={withdrawalUnits}
                onChange={(event) => setWithdrawalUnits(event.target.value)}
                placeholder={arabic ? "مبلغ السحب" : "Withdrawal amount"}
                disabled={!enabled || withdrawing}
                aria-label={arabic ? "مبلغ السحب" : "Withdrawal amount"}
              />
              <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-muted-foreground">
                {country.currency}
              </span>
            </div>
            <Button
              type="button"
              onClick={() => void withdraw()}
              disabled={!enabled || withdrawing || !GT_BALANCE_POLICY.withdrawalsAllowed}
            >
              {withdrawing ? (
                <LoaderCircle className="me-2 h-4 w-4 animate-spin" aria-hidden />
              ) : null}
              {arabic ? "طلب السحب" : "Request"}
            </Button>
          </div>

          {withdrawalMessage ? (
            <p className="mt-4 text-xs font-semibold text-muted-foreground" role="status">
              {withdrawalMessage}
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-3xl border border-hairline bg-card p-5 sm:p-6">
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
                ? "سجل الخادم فقط هو المصدر المعتمد للشحن والشراء والسحب والاسترداد."
                : "Only the server ledger is authoritative for top-ups, purchases, withdrawals and refunds."}
            </p>
          </div>
        </div>
        <Button variant="outline" className="mt-4 w-full" disabled={!enabled}>
          {arabic ? "عرض كل العمليات" : "View all transactions"}
          <ArrowUpRight className="ms-2 h-4 w-4" aria-hidden />
        </Button>
      </section>
    </div>
  );
}
