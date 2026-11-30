import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (file) => readFile(path.resolve("src", file), "utf8");

test("BOXY cart renders server-provided product images in page and drawer", async () => {
  const [cart, drawer] = await Promise.all([
    read("routes/cart.tsx"),
    read("components/commerce/cart-drawer.tsx"),
  ]);

  assert.match(cart, /src=\{l\.product\.image\}/);
  assert.match(drawer, /src=\{line\.product\.image\}/);
  assert.match(cart, /l\.product\.imageAlt \|\| l\.product\.title/);
  assert.match(drawer, /line\.product\.imageAlt \|\| line\.product\.title/);
  assert.match(cart, /<Package className=/);
  assert.match(drawer, /<Package className=/);
});

test("BOXY cart drawer is a keyboard-accessible modal dialog", async () => {
  const drawer = await read("components/commerce/cart-drawer.tsx");

  assert.match(drawer, /role="dialog"/);
  assert.match(drawer, /aria-modal="true"/);
  assert.match(drawer, /aria-labelledby="boxy-cart-title"/);
  assert.match(
    drawer,
    /document\.addEventListener\("keydown", handleDialogKeyDown\)/,
  );
  assert.match(drawer, /event\.key === "Escape"/);
  assert.match(drawer, /event\.key !== "Tab"/);
  assert.match(drawer, /!panel\?\.contains\(document\.activeElement\)/);
  assert.equal((drawer.match(/h-11 w-11/g) || []).length, 4);
  assert.match(drawer, /previousBodyOverflow/);
  assert.ok(drawer.includes("previouslyFocused.focus()"));
});

test("BOXY cart does not claim coupon validation without a server-side coupon API", async () => {
  const [cart, drawer] = await Promise.all([
    read("routes/cart.tsx"),
    read("components/commerce/cart-drawer.tsx"),
  ]);

  assert.doesNotMatch(cart, /setApplied|Coupon code|كود الخصم/);
  assert.doesNotMatch(drawer, /setApplied|applyCoupon|ui\.cart\.invalidCode/);
  assert.match(cart, /يُحسب عند الدفع|At checkout/);
  assert.match(drawer, /ui\.cart\.atCheckout/);
});
