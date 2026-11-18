import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (file) => readFile(path.resolve(file), "utf8");

test("checkout form persistence is tab-scoped, guarded and cleared after ordering", async () => {
  const [storage, checkout] = await Promise.all([
    read("src/lib/commerce/checkout-form-storage.ts"),
    read("src/routes/checkout.tsx"),
  ]);

  assert.match(storage, /window\.sessionStorage/);
  assert.doesNotMatch(storage, /localStorage/, "address data must not outlive the tab");
  assert.doesNotMatch(storage, /fetch\(|navigator\.sendBeacon/, "never sent anywhere");
  assert.match(storage, /try \{/);
  assert.match(storage, /MAX_FIELD_LENGTH/);

  assert.match(checkout, /readCheckoutForm\(\)/);
  assert.match(checkout, /writeCheckoutForm\(form\)/);
  assert.match(checkout, /clearCheckoutForm\(\)/);
  assert.match(checkout, /isValidEmail/);
  assert.match(checkout, /isValidPhone/);
});
