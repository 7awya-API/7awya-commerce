import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const componentUrl = new URL("../src/components/common/gt-bot-float.tsx", import.meta.url);
const eventsUrl = new URL("../src/lib/hana-panel.ts", import.meta.url);
const brandCssUrl = new URL("../public/assets/gt-brand.css", import.meta.url);

test("Hana panel has no standalone floating launcher or drag persistence", async () => {
  const [component, events, brandCss] = await Promise.all([
    readFile(componentUrl, "utf8"),
    readFile(eventsUrl, "utf8"),
    readFile(brandCssUrl, "utf8"),
  ]);

  assert.match(events, /export const HANA_OPEN_EVENT = "gt:hana-open";/);
  assert.match(component, /data-gt-bot-panel/);
  assert.match(component, /aria-modal="false"/);
  assert.doesNotMatch(component, /data-gt-bot-float|HOLD_TO_DRAG|POSITION_STORAGE_KEY/);
  assert.doesNotMatch(component, /onPointerDown|setPointerCapture|localStorage/);
  assert.doesNotMatch(brandCss, /data-gt-bot-float/);
});
