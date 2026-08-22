import { supabase } from "@/integrations/supabase/client";

export type GtBalanceSnapshot = {
  status: "ready" | "guest" | "unavailable";
  currency: string | null;
  availableMinor: number | null;
  fractionDigits: number;
};

export type GtTopUpResult =
  | { ok: true; checkoutUrl: string }
  | { ok: false; reason: "guest" | "unavailable" | "rejected" };

const API_BASE = (import.meta.env.VITE_GT_BALANCE_API_URL as string | undefined)?.replace(/\/$/, "");

async function accessToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function fetchGtBalance(): Promise<GtBalanceSnapshot> {
  const token = await accessToken();
  if (!token) {
    return { status: "guest", currency: null, availableMinor: null, fractionDigits: 3 };
  }
  if (!API_BASE) {
    return { status: "unavailable", currency: null, availableMinor: null, fractionDigits: 3 };
  }

  try {
    const response = await fetch(`${API_BASE}/v1/balance`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
    });
    if (!response.ok) throw new Error("balance-unavailable");
    const payload = (await response.json()) as {
      currency?: unknown;
      availableMinor?: unknown;
      fractionDigits?: unknown;
    };
    if (
      typeof payload.currency !== "string" ||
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
      currency: payload.currency,
      availableMinor: payload.availableMinor,
      fractionDigits,
    };
  } catch {
    return { status: "unavailable", currency: null, availableMinor: null, fractionDigits: 3 };
  }
}

export async function requestGtBalanceTopUp({
  amountMinor,
  currency,
}: {
  amountMinor: number;
  currency: string;
}): Promise<GtTopUpResult> {
  const token = await accessToken();
  if (!token) return { ok: false, reason: "guest" };
  if (!API_BASE) return { ok: false, reason: "unavailable" };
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
      body: JSON.stringify({ amountMinor, currency }),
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

export function formatMinorBalance(snapshot: GtBalanceSnapshot) {
  if (
    snapshot.status !== "ready" ||
    snapshot.availableMinor === null ||
    !snapshot.currency
  ) {
    return null;
  }
  const divisor = 10 ** snapshot.fractionDigits;
  return `${snapshot.currency} ${(snapshot.availableMinor / divisor).toFixed(snapshot.fractionDigits)}`;
}
