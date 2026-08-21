import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("GARHY market selector contains only GCC and Egypt with their display currencies", async () => {
  const markets = await read("lib/commerce/markets.ts");
  const required = [
    ["SA", "SAR", "ر.س"],
    ["AE", "AED", "د.إ"],
    ["EG", "EGP", "ج.م"],
    ["KW", "KWD", "د.ك"],
    ["QA", "QAR", "ر.ق"],
    ["OM", "OMR", "ر.ع"],
    ["BH", "BHD", "د.ب"],
  ];

  const marketCodes = [...markets.matchAll(/code:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.deepEqual(marketCodes, required.map(([code]) => code));

  for (const [code, currency, symbol] of required) {
    assert.match(markets, new RegExp(`code: "${code}"`));
    assert.match(markets, new RegExp(`currency: "${currency}"`));
    assert.ok(markets.includes(`symbol: "${symbol}"`), `${code} is missing ${symbol}`);
  }

  assert.match(markets, /دول الخليج/);
  assert.match(markets, /nameAr: "مصر"/);
  assert.match(markets, /Calculated at checkout/);
});

test("currency display conversion remains automatic, cached and fail-safe", async () => {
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

  assert.match(switcher, /COUNTRIES\.map/);
  assert.match(switcher, /candidate\.currency/);
  assert.match(switcher, /ExchangeRate-API/);
  assert.match(switcher, /multi-currency settlement/);
  assert.doesNotMatch(switcher, /MARKET_GROUPS/);
  assert.match(header, /<CountrySwitcher compact \/>/);
});
