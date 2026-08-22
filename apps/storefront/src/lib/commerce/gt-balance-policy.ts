import { COUNTRIES } from "@/lib/commerce/markets";

export const GT_BALANCE_POLICY = {
  balanceModel: "per-market-currency",
  purchasesAllowed: true,
  withdrawalsAllowed: true,
  refundDestination: "original-payment-method",
  expires: false,
} as const;

export type GtBalanceMarketPolicy = {
  marketCode: string;
  currency: string;
};

export const GT_BALANCE_MARKETS: readonly GtBalanceMarketPolicy[] = COUNTRIES.map((country) => ({
  marketCode: country.code,
  currency: country.currency,
}));

export function isGtBalanceMarketCurrency(marketCode: string, currency: string) {
  return GT_BALANCE_MARKETS.some(
    (market) => market.marketCode === marketCode && market.currency === currency,
  );
}
