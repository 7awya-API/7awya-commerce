import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const read = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

test("market selector renders the complete canonical market catalogue", async () => {
  const [markets, selector] = await Promise.all([
    read("lib/commerce/markets.ts"),
    read("components/commerce/country-switcher.tsx"),
  ]);

  const marketCodes = [...markets.matchAll(/code:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.equal(marketCodes.length, 17, "canonical market catalogue must contain all 17 markets");
  assert.equal(new Set(marketCodes).size, 17, "market codes must be unique");

  for (const code of [
    "SA",
    "AE",
    "OM",
    "KW",
    "QA",
    "BH",
    "MA",
    "DZ",
    "TN",
    "JO",
    "DE",
    "FR",
    "IT",
    "GB",
    "CN",
    "JP",
    "MY",
  ]) {
    assert.ok(marketCodes.includes(code), `missing required market ${code}`);
  }

  assert.match(selector, /import \{ COUNTRIES, MARKET_GROUPS \}/);
  assert.match(selector, /COUNTRIES\.filter\(\(candidate\) => candidate\.group === group\.id\)/);
  assert.match(selector, /data-market-count=\{COUNTRIES\.length\}/);
  assert.match(selector, /data-garhy-market-list/);
  assert.match(selector, /overflow-y-scroll/);
  assert.doesNotMatch(selector, /const \{[\s\S]{0,120}\bcountries,/);
});

test("auth uses a professional international dial-code selector for sign-in and registration", async () => {
  const [auth, dialCodes] = await Promise.all([
    read("routes/auth.tsx"),
    read("lib/commerce/phone-country-codes.ts"),
  ]);

  const isoCodes = [...dialCodes.matchAll(/iso2:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.ok(isoCodes.length >= 30, "expected a broad global phone-country list");

  for (const marker of [
    'dialCode: "+966"',
    'dialCode: "+971"',
    'dialCode: "+968"',
    'dialCode: "+20"',
    'dialCode: "+44"',
    'dialCode: "+1"',
    'dialCode: "+86"',
    'dialCode: "+81"',
    'dialCode: "+91"',
  ]) {
    assert.match(dialCodes, new RegExp(marker.replace(/[+]/g, "\\+")));
  }

  assert.match(auth, /function PhoneNumberField/);
  assert.match(auth, /PHONE_COUNTRY_CODES\.map/);
  assert.match(auth, /normalizeInternationalPhone/);
  assert.match(auth, /\^\\\+\[1-9\]\\d\{6,14\}\$/);
  assert.match(auth, /phone_country: country\.iso2/);
  assert.match(auth, /phone_dial_code: country\.dialCode/);

  const phoneFieldUsages = (auth.match(/<PhoneNumberField/g) || []).length;
  assert.equal(phoneFieldUsages, 2, "phone selector must be shared by phone sign-in and registration");
});
