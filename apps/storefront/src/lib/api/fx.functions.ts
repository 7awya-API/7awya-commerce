import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DISPLAY_CURRENCIES } from "@/lib/commerce/markets";

const DEFAULT_FX_API_BASE = "https://open.er-api.com/v6";
const SERVER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5_000;

export type FxRateSnapshot = {
  baseCode: string;
  rates: Record<string, number>;
  updatedAt: string;
  source: "exchange-rate-api-open";
};

type CachedFx = {
  expiresAt: number;
  snapshot: FxRateSnapshot;
};

const serverCache = new Map<string, CachedFx>();

const baseCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/)
  .transform((value) => value.toUpperCase());

const providerResponseSchema = z.object({
  result: z.literal("success"),
  base_code: z.string(),
  time_last_update_unix: z.number(),
  rates: z.record(z.string(), z.number()),
});

function resolveFxApiBase(): string {
  const configured = process.env.GT_FX_API_BASE?.trim() || DEFAULT_FX_API_BASE;
  const url = new URL(configured);
  if (url.protocol !== "https:") throw new Error("FX API must use HTTPS.");
  return url.toString().replace(/\/$/, "");
}

function getCached(baseCode: string): FxRateSnapshot | null {
  const cached = serverCache.get(baseCode);
  if (!cached) return null;
  if (cached.expiresAt <= Date.now()) {
    serverCache.delete(baseCode);
    return null;
  }
  return cached.snapshot;
}

export const getDisplayFxRates = createServerFn({ method: "GET" })
  .validator(z.object({ baseCode: baseCodeSchema }))
  .handler(async ({ data }): Promise<FxRateSnapshot> => {
    const cached = getCached(data.baseCode);
    if (cached) return cached;

    const response = await fetch(`${resolveFxApiBase()}/latest/${data.baseCode}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`FX provider returned HTTP ${response.status}.`);
    }

    const parsed = providerResponseSchema.parse(await response.json());
    if (parsed.base_code.toUpperCase() !== data.baseCode) {
      throw new Error("FX provider returned an unexpected base currency.");
    }

    const requestedCodes = new Set([...DISPLAY_CURRENCIES, data.baseCode]);
    const rates = Object.fromEntries(
      Object.entries(parsed.rates).filter(
        ([code, rate]) => requestedCodes.has(code) && Number.isFinite(rate) && rate > 0,
      ),
    );
    rates[data.baseCode] = 1;

    const missing = DISPLAY_CURRENCIES.filter((code) => !rates[code]);
    if (missing.length > 0) {
      throw new Error(`FX provider is missing required display currencies: ${missing.join(", ")}.`);
    }

    const snapshot: FxRateSnapshot = {
      baseCode: data.baseCode,
      rates,
      updatedAt: new Date(parsed.time_last_update_unix * 1000).toISOString(),
      source: "exchange-rate-api-open",
    };

    serverCache.set(data.baseCode, {
      expiresAt: Date.now() + SERVER_CACHE_TTL_MS,
      snapshot,
    });

    return snapshot;
  });
