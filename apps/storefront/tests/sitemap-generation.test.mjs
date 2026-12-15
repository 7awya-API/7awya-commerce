import assert from "node:assert/strict";
import test from "node:test";

import { buildSitemapXml } from "../src/lib/seo/sitemap.mjs";

test("builds a standards-shaped sitemap with canonical entries", () => {
  const xml = buildSitemapXml([
    {
      loc: "https://store.garhy.tech/product/device-a",
      changefreq: "weekly",
      priority: 0.7,
    },
  ]);

  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/store\.garhy\.tech\/product\/device-a<\/loc>/);
  assert.match(xml, /<changefreq>weekly<\/changefreq>/);
  assert.match(xml, /<priority>0\.7<\/priority>/);
});

test("deduplicates canonical locations", () => {
  const xml = buildSitemapXml([
    { loc: "https://store.garhy.tech/catalog" },
    { loc: "https://store.garhy.tech/catalog" },
  ]);

  assert.equal((xml.match(/<url>/g) ?? []).length, 1);
});

test("rejects off-origin, query-bearing and fragment URLs", () => {
  for (const loc of [
    "https://example.com/product/device",
    "http://store.garhy.tech/product/device",
    "https://store.garhy.tech/product/device?preview=1",
    "https://store.garhy.tech/product/device#details",
  ]) {
    assert.throws(() => buildSitemapXml([{ loc }]), TypeError);
  }
});

test("preserves decimal priority precision", () => {
  const xml = buildSitemapXml([
    { loc: "https://store.garhy.tech/catalog", priority: 0.65 },
  ]);

  assert.match(xml, /<priority>0\.65<\/priority>/);
});

test("rejects invalid priorities and change frequencies", () => {
  assert.throws(
    () => buildSitemapXml([{ loc: "https://store.garhy.tech/", priority: 1.1 }]),
    RangeError,
  );
  assert.throws(
    () => buildSitemapXml([{ loc: "https://store.garhy.tech/", priority: "0.5" }]),
    RangeError,
  );
  assert.throws(
    () => buildSitemapXml([{ loc: "https://store.garhy.tech/", changefreq: "sometimes" }]),
    TypeError,
  );
});
