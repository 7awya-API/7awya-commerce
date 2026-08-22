import { Link } from "@tanstack/react-router";
import { Plus, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import {
  fetchGtBalance,
  formatMinorBalance,
  type GtBalanceSnapshot,
} from "@/lib/commerce/gt-balance";

const INITIAL: GtBalanceSnapshot = {
  status: "unavailable",
  marketCode: null,
  currency: null,
  availableMinor: null,
  fractionDigits: 3,
};

export function GtBalanceChip({ compact = false }: { compact?: boolean }) {
  const { lang } = useLanguage();
  const { country } = useCountry();
  const arabic = lang === "ar";
  const [snapshot, setSnapshot] = useState<GtBalanceSnapshot>(INITIAL);

  useEffect(() => {
    let active = true;
    void fetchGtBalance({ marketCode: country.code, currency: country.currency }).then((next) => {
      if (active) setSnapshot(next);
    });
    return () => {
      active = false;
    };
  }, [country.code, country.currency]);

  const value = formatMinorBalance(snapshot);
  const subtitle =
    value ??
    (snapshot.status === "guest"
      ? arabic
        ? "سجّل الدخول"
        : "Sign in"
      : arabic
        ? "غير مفعّل"
        : "Not enabled");

  return (
    <Link
      to={snapshot.status === "guest" ? "/auth" : "/account/wallet"}
      data-gt-balance-chip
      data-gt-balance-market={country.code}
      className={`group inline-flex shrink-0 items-center rounded-2xl border border-blue-200/70 bg-gradient-to-br from-[#07162d] via-[#0e2849] to-[#153f73] text-white shadow-[0_12px_26px_-18px_rgba(23,105,224,.75)] transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35 ${
        compact
          ? "relative h-9 w-9 justify-center p-0 min-[380px]:w-auto min-[380px]:gap-1.5 min-[380px]:px-2"
          : "h-11 gap-2.5 px-3"
      }`}
      aria-label={arabic ? "رصيد GARHY" : "GARHY Balance"}
    >
      <span
        className={`grid place-items-center rounded-full bg-white/10 text-blue-100 ring-1 ring-white/10 ${
          compact ? "h-7 w-7" : "h-7 w-7"
        }`}
      >
        <WalletCards className="h-3.5 w-3.5" aria-hidden />
      </span>
      <span
        className={`${compact ? "hidden min-[380px]:block" : "block"} min-w-0 text-start leading-tight`}
      >
        {!compact ? (
          <span className="block text-[8px] font-bold uppercase tracking-[0.08em] text-blue-100/85">
            {arabic ? "رصيد GARHY" : "GARHY Balance"}
          </span>
        ) : null}
        <strong
          className="block max-w-[4.5rem] truncate whitespace-nowrap text-[10px] font-black"
          dir="ltr"
        >
          {subtitle}
        </strong>
      </span>
      <span
        className={`grid place-items-center rounded-full bg-[#1769e0] text-white shadow-sm transition-transform group-hover:scale-105 ${
          compact
            ? "absolute -end-0.5 -top-0.5 h-4 w-4 min-[380px]:static min-[380px]:h-6 min-[380px]:w-6"
            : "h-6 w-6"
        }`}
      >
        <Plus
          className={
            compact ? "h-2.5 w-2.5 min-[380px]:h-3.5 min-[380px]:w-3.5" : "h-3.5 w-3.5"
          }
          aria-hidden
        />
      </span>
    </Link>
  );
}
