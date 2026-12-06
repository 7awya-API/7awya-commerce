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
  const [fx, marketDetection, context, switcher, header] = await Promise.all([
    read("lib/api/fx.functions.ts"),
    read("lib/api/market-detection.functions.ts"),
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
  assert.match(context, /const detected = COUNTRIES.find/);
  assert.match(context, /if \(baseCode === country.currency\) return 1;/);
  assert.match(context, /const rate = fxRates\[country.currency\]/);
  assert.match(context, /const displayCurrencyCode = conversionRate \? country.currency : storeCurrencyCode;/);
  assert.match(context, /baseValue \* conversionRate/);
  assert.match(context, /currencyDisplay: "narrowSymbol"/);
  assert.match(context, /FX_CLIENT_CACHE_MAX_AGE_MS/);
  assert.match(context, /"unavailable"/);

  assert.match(switcher, /COUNTRIES\.map/);
  assert.match(switcher, /candidate\.currency/);
  assert.match(switcher, /ExchangeRate-API/);
  assert.match(switcher, /multi-currency settlement/);
  assert.doesNotMatch(switcher, /MARKET_GROUPS/);
  assert.match(header, /<CountrySwitcher compact \/>/);
});
