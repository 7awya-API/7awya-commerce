import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { isGtBalanceMarketCurrency } from "@/lib/commerce/gt-balance-policy";

export type GtBalanceSnapshot = {
  status: "ready" | "guest" | "unavailable";
  marketCode: string | null;
  currency: string | null;
  availableMinor: number | null;
  fractionDigits: number;
};

export type GtTopUpResult =
  { ok: true; checkoutUrl: string } | { ok: false; reason: "guest" | "unavailable" | "rejected" };

export type GtWithdrawalResult =
  | { ok: true; requestId: string; status: "pending" }
  | { ok: false; reason: "guest" | "unavailable" | "rejected" };

const API_BASE = (import.meta.env.VITE_GT_BALANCE_API_URL as string | undefined)?.replace(
  /\/$/,
  "",
);

async function accessToken() {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

function unavailable(): GtBalanceSnapshot {
  return {
    status: "unavailable",
    marketCode: null,
    currency: null,
    availableMinor: null,
    fractionDigits: 3,
  };
}

export async function fetchGtBalance({
  marketCode,
  currency,
}: {
  marketCode: string;
  currency: string;
}): Promise<GtBalanceSnapshot> {
  const token = await accessToken();
  if (!token) {
    return {
      status: "guest",
      marketCode: null,
      currency: null,
      availableMinor: null,
      fractionDigits: 3,
    };
  }
  if (!API_BASE || !isGtBalanceMarketCurrency(marketCode, currency)) return unavailable();

  try {
    const query = new URLSearchParams({ market: marketCode, currency });
    const response = await fetch(`${API_BASE}/v1/balance?${query.toString()}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
    });
    if (!response.ok) throw new Error("balance-unavailable");
    const payload = (await response.json()) as {
      marketCode?: unknown;
      currency?: unknown;
      availableMinor?: unknown;
      fractionDigits?: unknown;
    };
    if (
      payload.marketCode !== marketCode ||
      payload.currency !== currency ||
      typeof payload.availableMinor !== "number" ||
      !Number.isSafeInteger(payload.availableMinor)
    ) {
      throw new Error("invalid-balance-payload");
    }
    const fractionDigits =
      typeof payload.fractionDigits === "number" && Number.isInteger(payload.fractionDigits)
        ? Math.min(3, Math.max(0, payload.fractionDigits))
        : 3;
    return {
      status: "ready",
      marketCode,
      currency,
      availableMinor: payload.availableMinor,
      fractionDigits,
    };
  } catch {
    return unavailable();
  }
}

export async function requestGtBalanceTopUp({
  amountMinor,
  marketCode,
  currency,
}: {
  amountMinor: number;
  marketCode: string;
  currency: string;
}): Promise<GtTopUpResult> {
  const token = await accessToken();
  if (!token) return { ok: false, reason: "guest" };
  if (!API_BASE) return { ok: false, reason: "unavailable" };
  if (!isGtBalanceMarketCurrency(marketCode, currency)) {
    return { ok: false, reason: "rejected" };
  }
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0 || amountMinor > 1_000_000_000) {
    return { ok: false, reason: "rejected" };
  }

  try {
    const response = await fetch(`${API_BASE}/v1/top-ups`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "Idempotency-Key": crypto.randomUUID(),
      },
      credentials: "omit",
      cache: "no-store",
      body: JSON.stringify({ amountMinor, marketCode, currency }),
    });
    if (!response.ok) return { ok: false, reason: "rejected" };
    const payload = (await response.json()) as { checkoutUrl?: unknown };
    if (typeof payload.checkoutUrl !== "string" || !/^https:\/\//i.test(payload.checkoutUrl)) {
      return { ok: false, reason: "rejected" };
    }
    return { ok: true, checkoutUrl: payload.checkoutUrl };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export async function requestGtBalanceWithdrawal({
  amountMinor,
  marketCode,
  currency,
}: {
  amountMinor: number;
  marketCode: string;
  currency: string;
}): Promise<GtWithdrawalResult> {
  const token = await accessToken();
  if (!token) return { ok: false, reason: "guest" };
  if (!API_BASE) return { ok: false, reason: "unavailable" };
  if (!isGtBalanceMarketCurrency(marketCode, currency)) {
    return { ok: false, reason: "rejected" };
  }
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    return { ok: false, reason: "rejected" };
  }

  try {
    const response = await fetch(`${API_BASE}/v1/withdrawals`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "Idempotency-Key": crypto.randomUUID(),
      },
      credentials: "omit",
      cache: "no-store",
      body: JSON.stringify({ amountMinor, marketCode, currency }),
    });
    if (!response.ok) return { ok: false, reason: "rejected" };
    const payload = (await response.json()) as { requestId?: unknown; status?: unknown };
    if (
      typeof payload.requestId !== "string" ||
      payload.requestId.length < 8 ||
      payload.status !== "pending"
    ) {
      return { ok: false, reason: "rejected" };
    }
    return { ok: true, requestId: payload.requestId, status: "pending" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function formatMinorBalance(snapshot: GtBalanceSnapshot) {
  if (snapshot.status !== "ready" || snapshot.availableMinor === null || !snapshot.currency) {
    return null;
  }
  const divisor = 10 ** snapshot.fractionDigits;
  return `${snapshot.currency} ${(snapshot.availableMinor / divisor).toFixed(snapshot.fractionDigits)}`;
}
