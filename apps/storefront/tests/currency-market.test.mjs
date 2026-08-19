import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("GARHY market selector covers requested countries and local currencies", async () => {
  const markets = await read("lib/commerce/markets.ts");
  const required = [
    ["SA", "SAR", "ر.س"],
    ["AE", "AED", "د.إ"],
    ["OM", "OMR", "ر.ع"],
    ["KW", "KWD", "د.ك"],
    ["QA", "QAR", "ر.ق"],
    ["BH", "BHD", "د.ب"],
    ["MA", "MAD", "د.م."],
    ["DE", "EUR", "€"],
    ["FR", "EUR", "€"],
    ["IT", "EUR", "€"],
    ["GB", "GBP", "£"],
    ["CN", "CNY", "¥"],
    ["JP", "JPY", "¥"],
    ["MY", "MYR", "RM"],
    ["DZ", "DZD", "د.ج"],
    ["TN", "TND", "د.ت"],
    ["JO", "JOD", "د.ا"],
  ];

  for (const [code, currency, symbol] of required) {
    assert.match(markets, new RegExp(`code: "${code}"`));
    assert.match(markets, new RegExp(`currency: "${currency}"`));
    assert.ok(markets.includes(`symbol: "${symbol}"`), `${code} is missing ${symbol}`);
  }

  assert.match(markets, /دول الخليج/);
  assert.match(markets, /الشرق الأوسط وشمال أفريقيا/);
  assert.match(markets, /Calculated at checkout/);
});

test("currency display conversion is automatic, cached and fail-safe", async () => {
  const [fx, context, switcher, header] = await Promise.all([
    read("lib/api/fx.functions.ts"),
    read("contexts/commerce-context.tsx"),
    read("components/commerce/country-switcher.tsx"),
    read("components/layout/site-header.tsx"),
  ]);

  assert.match(fx, /open\.er-api\.com\/v6/);
  assert.match(fx, /DISPLAY_CURRENCIES/);
  assert.match(fx, /AbortSignal\.timeout/);
  assert.doesNotMatch(fx, /API[_-]?KEY/i);

  assert.match(context, /getDisplayFxRates/);
  assert.match(context, /baseValue \* conversionRate/);
  assert.match(context, /currencyDisplay: "narrowSymbol"/);
  assert.match(context, /FX_CLIENT_CACHE_MAX_AGE_MS/);
  assert.match(context, /"unavailable"/);

  assert.match(switcher, /MARKET_GROUPS/);
  assert.match(switcher, /candidate\.symbol/);
  assert.match(switcher, /ExchangeRate-API/);
  assert.match(switcher, /multi-currency settlement/);
  assert.match(header, /<CountrySwitcher compact \/>/);
});
