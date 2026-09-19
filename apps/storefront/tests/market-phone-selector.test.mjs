import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const read = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

const supportedMarkets = [
  "SA", "AE", "EG", "KW", "QA", "OM", "BH", "MA", "DZ", "TN", "TR", "IT",
  "FR", "GB", "SE", "CZ", "CH", "CA", "US", "CN", "JP", "KR", "MY", "TW",
];

test("market selector exposes all 24 canonical markets in a portal-backed mobile sheet", async () => {
  const [markets, selector] = await Promise.all([
    read("lib/commerce/markets.ts"),
    read("components/commerce/country-switcher.tsx"),
  ]);

  const marketCodes = [...markets.matchAll(/code:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.deepEqual(marketCodes, supportedMarkets);
  assert.equal(new Set(marketCodes).size, supportedMarkets.length);
  assert.match(selector, /COUNTRIES\.map\(\(candidate\) =>/);
  assert.match(selector, /data-market-count=\{COUNTRIES\.length\}/);
  assert.match(selector, /data-garhy-market-list/);
  assert.match(selector, /createPortal\(/);
  assert.match(selector, /data-garhy-market-mobile-shell/);
});

test("registration is email-first and does not require a phone number", async () => {
  const auth = await read("routes/auth.tsx");

  assert.match(auth, /supabase\.auth\.signUp/);
  assert.match(auth, /email:\s*normalizedEmail/);
  assert.match(auth, /full_name:\s*name\.trim\(\)/);
  assert.doesNotMatch(auth, /PhoneNumberField|type="tel"|phone_country|phone_dial_code|type:\s*"sms"/);
});
