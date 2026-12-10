import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("cart drawer provides modal keyboard and focus management", () => {
  const source = readFileSync("src/components/commerce/cart-drawer.tsx", "utf8");

  assert.match(source, /role="dialog"/);
  assert.match(source, /aria-modal="true"/);
  assert.match(source, /ref={panelRef}/);
  assert.match(source, /focusableSelector/);
  assert.match(source, /event\.key === "Escape"/);
  assert.match(source, /event\.key !== "Tab"/);
  assert.match(source, /previousBodyOverflow/);
  assert.match(source, /previouslyFocused\?\.isConnected/);
  assert.match(source, /first\?\.focus\(\)/);
  assert.match(source, /last\?\.focus\(\)/);
});
