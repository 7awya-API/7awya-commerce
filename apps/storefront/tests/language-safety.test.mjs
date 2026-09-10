import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("Egypt market locale is registered and AR/EN switching is fail-safe", async () => {
  const [i18nSource, languageHook, markets] = await Promise.all([
    read("lib/i18n.ts"),
    read("hooks/use-language.ts"),
    read("lib/commerce/markets.ts"),
  ]);

  assert.match(markets, /code:\s*"EG"[\s\S]*?uiLocale:\s*"ar-EG"/);
  assert.match(i18nSource, /"ar-EG"/);
  assert.match(i18nSource, /SUPPORTED_STOREFRONT_LOCALES/);

  assert.match(languageHook, /EXPLICIT_LANGUAGE_STORAGE_KEY = "gt\.ui-language\.v1"/);
  assert.match(languageHook, /function safeReadStorage/);
  assert.match(languageHook, /function safeWriteStorage[\s\S]*?try \{[\s\S]*?window\.localStorage\.setItem/);
  assert.match(languageHook, /persistExplicitLanguage[\s\S]*?safeWriteStorage/);
  assert.match(languageHook, /i18n\.on\("languageChanged"/);
  assert.match(languageHook, /\.catch\(\(error\)/);
  assert.match(languageHook, /document\.documentElement\.dir/);
});
