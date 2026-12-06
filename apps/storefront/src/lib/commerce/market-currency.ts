export type MarketRateMap = Record<string, number>;

function validCurrencyCode(value: string): boolean {
  return /^[A-Z]{3}$/.test(value.trim().toUpperCase());
}

function validRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/** Returns a conversion multiplier from server settlement currency to market currency. */
export function resolveMarketConversionRate(
  settlementCurrencyCode: string,
  marketCurrencyCode: string,
  rates: MarketRateMap,
): number | null {
  const settlement = settlementCurrencyCode.trim().toUpperCase();
  const market = marketCurrencyCode.trim().toUpperCase();
  if (!validCurrencyCode(settlement) || !validCurrencyCode(market)) return null;
  if (settlement === market) return 1;
  const rate = rates[market];
  return validRate(rate) ? rate : null;
}

/** Formats a settlement amount for the market without changing the payable amount. */
export function formatMarketAmount({
  amount,
  locale,
  settlementCurrencyCode,
  marketCurrencyCode,
  conversionRate,
  marketSymbol,
  settlementSymbol,
}: {
  amount: number;
  locale: string;
  settlementCurrencyCode: string;
  marketCurrencyCode: string;
  conversionRate: number | null;
  marketSymbol: string;
  settlementSymbol: string;
}): string {
  const baseAmount = Number.isFinite(amount) ? amount : 0;
  const converted = conversionRate !== null;
  const value = converted ? baseAmount * conversionRate : baseAmount;
  const currencyCode = converted
    ? marketCurrencyCode.trim().toUpperCase()
    : settlementCurrencyCode.trim().toUpperCase();

  if (validCurrencyCode(currencyCode)) {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currencyCode,
        currencyDisplay: "narrowSymbol",
      }).format(value);
    } catch {
      // Invalid locale/currency combinations use the stable numeric fallback below.
    }
  }

  const number = value.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol = converted ? marketSymbol : settlementSymbol;
  return symbol ? `${symbol} ${number}` : number;
}
