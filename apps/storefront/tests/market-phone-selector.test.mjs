import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const read = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

const supportedMarkets = ["SA", "AE", "EG", "KW", "QA", "OM", "BH"];

test("market selector exposes all seven approved GCC and Egypt markets in a portal-backed mobile sheet", async () => {
  const [markets, selector] = await Promise.all([
    read("lib/commerce/markets.ts"),
    read("components/commerce/country-switcher.tsx"),
  ]);

  const marketCodes = [...markets.matchAll(/code:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.deepEqual(
    marketCodes,
    supportedMarkets,
    "commerce market order must match the approved mobile selector",
  );
  assert.equal(new Set(marketCodes).size, supportedMarkets.length, "market codes must be unique");

  assert.match(selector, /COUNTRIES\.map\(\(candidate\) =>/);
  assert.match(selector, /data-market-count=\{COUNTRIES\.length\}/);
  assert.match(selector, /data-garhy-market-list/);
  assert.match(selector, /data-market-layout=\{mobile \? "mobile-grid" : "desktop-list"\}/);
  assert.match(selector, /createPortal\(/);
  assert.match(selector, /data-garhy-market-mobile-shell/);
  assert.match(selector, /fixed inset-0 z-\[250\]/);
  assert.match(selector, /grid-cols-2/);
  assert.match(selector, /document\.body\.style\.overflow = "hidden"/);
  assert.match(selector, /candidate\.code} · \{candidate\.currency/);
  assert.doesNotMatch(selector, /MARKET_GROUPS/);
});

test("auth phone selector is restricted to the same seven supported commerce markets", async () => {
  const [auth, dialCodes] = await Promise.all([
    read("routes/auth.tsx"),
    read("lib/commerce/phone-country-codes.ts"),
  ]);

  const isoCodes = [...dialCodes.matchAll(/iso2:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.deepEqual(isoCodes, supportedMarkets, "auth dial-code selector must match storefront markets exactly");

  for (const marker of [
    'dialCode: "+966"',
    'dialCode: "+971"',
    'dialCode: "+20"',
    'dialCode: "+965"',
    'dialCode: "+974"',
    'dialCode: "+968"',
    'dialCode: "+973"',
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
