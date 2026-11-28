import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("authentication and deferred sign-in UI follow the dark orange storefront contract", () => {
  const auth = read("src/routes/auth.tsx");
  const deferred = read("src/components/layout/deferred-global-ui.tsx");
  const cart = read("src/routes/cart.tsx");

  assert.match(auth, /data-reference-account-guest/);
  assert.match(auth, /bg-background pb-24 lg:hidden/);
  assert.match(auth, /bg-\\[#ff7621\\] text-sm font-black text-\\[#170b04\\]/);
  assert.match(auth, /bg-\\[linear-gradient\\(180deg,#080d15_0%,#101a28_24%\\)\\]/);
  assert.doesNotMatch(auth, /#1769e0|border-blue-|bg-blue-|bg-\\[#f3f6fa\\]|bg-white/);

  assert.match(deferred, /bg-card\\/95/);
  assert.match(deferred, /bg-brand text-brand-foreground/);
  assert.doesNotMatch(deferred, /#1769e0|border-blue-|bg-white\\/95/);

  assert.match(cart, /bg-\\[#ff7621\\] font-semibold text-\\[#170b04\\]/);
});
