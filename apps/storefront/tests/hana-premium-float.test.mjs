import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const componentUrl = new URL(
  "../src/components/common/gt-bot-float.tsx",
  import.meta.url,
);
const eventsUrl = new URL("../src/lib/hana-panel.ts", import.meta.url);
const brandCssUrl = new URL("../public/assets/gt-brand.css", import.meta.url);

test("HANA uses a full-body floating launcher without drag persistence", async () => {
  const [component, events, brandCss] = await Promise.all([
    readFile(componentUrl, "utf8"),
    readFile(eventsUrl, "utf8"),
    readFile(brandCssUrl, "utf8"),
  ]);

  assert.match(events, /export const HANA_OPEN_EVENT = "gt:hana-open";/);
  assert.match(component, /data-gt-bot-float/);
  assert.match(component, /data-hana-fullbody-float/);
  assert.match(component, /\/assets\/hana-states\/\$\{asset\}\.webp/);
  assert.match(component, /HanaConversation/);
  assert.match(component, /data-gt-bot-panel/);
  assert.match(component, /aria-modal="false"/);
  assert.match(component, /أقدر أساعدك؟/);
  assert.doesNotMatch(
    component,
    /HOLD_TO_DRAG|POSITION_STORAGE_KEY|data-gt-bot-dragging/,
  );
  assert.doesNotMatch(
    component,
    /onPointerDown|setPointerCapture|localStorage/,
  );
  assert.match(brandCss, /HANA full-body storefront assistant/);
  assert.match(brandCss, /\[data-hana-fullbody-float\]/);
  assert.match(brandCss, /prefers-reduced-motion: reduce/);
  assert.match(brandCss, /data-hana-motion="hiding"/);
});
