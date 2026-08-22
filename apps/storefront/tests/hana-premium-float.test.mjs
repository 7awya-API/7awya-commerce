import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const componentUrl = new URL("../src/components/common/gt-bot-float.tsx", import.meta.url);
const brandCssUrl = new URL("../public/assets/gt-brand.css", import.meta.url);

test("Hana floating control keeps premium no-arrow drag treatment", async () => {
  const [component, brandCss] = await Promise.all([
    readFile(componentUrl, "utf8"),
    readFile(brandCssUrl, "utf8"),
  ]);

  assert.match(component, /const HOLD_TO_DRAG_MS = 380;/);
  assert.match(component, /const POSITION_STORAGE_KEY = "gt\.hana\.position\.v1";/);
  assert.match(component, /arabic \? "اسأل Hana" : "Ask Hana"/);

  assert.match(brandCss, /Hana AI — premium compact floating pill/);
  assert.match(
    brandCss,
    /\[data-gt-bot-float\] > button > span:last-child\s*\{[\s\S]*?display:\s*none !important;/,
  );
  assert.match(
    brandCss,
    /\[data-gt-bot-float\]\[data-gt-bot-dragging="true"\] > button\s*\{[\s\S]*?transform:\s*scale\(1\.035\);/,
  );
});
