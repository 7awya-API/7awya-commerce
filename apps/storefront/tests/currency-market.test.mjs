import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("GARHY market selector contains all 24 canonical markets with their display currencies", async () => {
  const markets = await read("lib/commerce/markets.ts");
  const required = [
    ["SA", "SAR", "ر.س"],
    ["AE", "AED", "د.إ"],
    ["EG", "EGP", "ج.م"],
    ["KW", "KWD", "د.ك"],
    ["QA", "QAR", "ر.ق"],
    ["OM", "OMR", "ر.ع"],
    ["BH", "BHD", "د.ب"],
    ["MA", "MAD", "د.م."],
    ["DZ", "DZD", "د.ج"],
    ["TN", "TND", "د.ت"],
    ["TR", "TRY", "₺"],
    ["IT", "EUR", "€"],
    ["FR", "EUR", "€"],
    ["GB", "GBP", "£"],
    ["SE", "SEK", "kr"],
    ["CZ", "CZK", "Kč"],
    ["CH", "CHF", "CHF"],
    ["CA", "CAD", "C$"],
    ["US", "USD", "$"],
    ["CN", "CNY", "¥"],
    ["JP", "JPY", "¥"],
    ["KR", "KRW", "₩"],
    ["MY", "MYR", "RM"],
    ["TW", "TWD", "NT$"],
  ];

  const marketCodes = [...markets.matchAll(/code:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.deepEqual(marketCodes, required.map(([code]) => code));
  assert.equal(new Set(marketCodes).size, required.length, "market codes must remain unique");

  for (const [code, currency, symbol] of required) {
    assert.match(markets, new RegExp(`code: "${code}"`));
    assert.match(markets, new RegExp(`currency: "${currency}"`));
    assert.ok(markets.includes(`symbol: "${symbol}"`), `${code} is missing ${symbol}`);
  }

  assert.match(markets, /دول الخليج/);
  assert.match(markets, /الشرق الأوسط وشمال أفريقيا/);
  assert.match(markets, /الأسواق الدولية/);
  assert.match(markets, /nameAr: "المملكة المتحدة \(إنجلترا\)"/);
  assert.match(markets, /Calculated at checkout/);
});

test("currency display conversion remains automatic, cached and fail-safe", async () => {
  const [fx, marketDetection, marketCurrency, context, switcher, header] = await Promise.all([
    read("lib/api/fx.functions.ts"),
    read("lib/api/market-detection.functions.ts"),
    read("lib/commerce/market-currency.ts"),
    read("contexts/commerce-context.tsx"),
    read("components/commerce/country-switcher.tsx"),
    read("components/layout/site-header.tsx"),
  ]);

  assert.match(fx, /open\.er-api\.com\/v6/);
  assert.match(marketDetection, /request\.cf\?\.country/);
  assert.match(marketDetection, /cf-ipcountry/);
  assert.match(marketDetection, /COUNTRIES\.some/);
  assert.match(context, /getMarketFromEdge/);
  assert.match(context, /saved choice takes priority/);
  assert.match(fx, /DISPLAY_CURRENCIES/);
  assert.match(fx, /AbortSignal\.timeout/);
  assert.doesNotMatch(fx, /API[_-]?KEY/i);

  assert.match(context, /getDisplayFxRates/);
  // Browser-region and shopper-selected markets both use local display currency.
  assert.doesNotMatch(context, /explicitMarket/);
  assert.match(context, /resolveLocaleCountry/);
  assert.match(marketCurrency, /if \(settlement === market\) return 1;/);
  assert.match(marketCurrency, /const rate = rates\[market\]/);
  assert.match(context, /const displayCurrencyCode = conversionRate \? country.currency : storeCurrencyCode;/);
  assert.match(context, /formatMarketAmount/);
  assert.match(marketCurrency, /baseAmount \* conversionRate/);
  assert.match(marketCurrency, /currencyDisplay: "narrowSymbol"/);
  assert.match(context, /FX_CLIENT_CACHE_MAX_AGE_MS/);
  assert.match(context, /"unavailable"/);

  assert.match(switcher, /COUNTRIES\.map/);
  assert.match(switcher, /candidate\.currency/);
  assert.match(switcher, /ExchangeRate-API/);
  assert.match(switcher, /multi-currency settlement/);
  assert.doesNotMatch(switcher, /MARKET_GROUPS/);
  assert.match(header, /<CountrySwitcher compact \/>/);
});

test("local currency conversion and formatting are correct for every canonical market", async () => {
  const { COUNTRIES, DISPLAY_CURRENCIES } = await import(path.resolve("src/lib/commerce/markets.ts"));
  const { formatMarketAmount, resolveMarketConversionRate } = await import(
    path.resolve("src/lib/commerce/market-currency.ts")
  );
  const rates = Object.fromEntries(DISPLAY_CURRENCIES.map((code) => [code, 1.25]));

  for (const market of COUNTRIES) {
    const rate = resolveMarketConversionRate("USD", market.currency, rates);
    assert.equal(rate, market.currency === "USD" ? 1 : 1.25, market.code);

    const formatted = formatMarketAmount({
      amount: 100,
      locale: market.locale,
      settlementCurrencyCode: "USD",
      marketCurrencyCode: market.currency,
      conversionRate: rate,
      marketSymbol: market.symbol,
      settlementSymbol: "$",
    });
    const expected = new Intl.NumberFormat(market.locale, {
      style: "currency",
      currency: market.currency,
      currencyDisplay: "narrowSymbol",
    }).format(100 * rate);
    assert.equal(formatted, expected, market.code);
  }

  assert.equal(resolveMarketConversionRate("USD", "SAR", { SAR: 0 }), null);
  assert.equal(resolveMarketConversionRate("USD", "SAR", { SAR: Number.NaN }), null);
  assert.equal(resolveMarketConversionRate("USD", "SAR", { SAR: Number.POSITIVE_INFINITY }), null);
  assert.equal(resolveMarketConversionRate("USD", "SAR", { SAR: -1 }), null);
  assert.equal(resolveMarketConversionRate("USD", "SAR", { SAR: "1.25" }), null);
  assert.equal(resolveMarketConversionRate("US", "SAR", { SAR: 1.25 }), null);
  assert.equal(resolveMarketConversionRate("USD", "USD", {}), 1);
  assert.equal(
    formatMarketAmount({
      amount: 12.5,
      locale: "en-US",
      settlementCurrencyCode: "USD",
      marketCurrencyCode: "SAR",
      conversionRate: null,
      marketSymbol: "ر.س",
      settlementSymbol: "$",
    }),
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(12.5),
  );
});
