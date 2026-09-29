import assert from "node:assert/strict";
import test from "node:test";

import { budgetFromQuery } from "../src/lib/api/hana-budget.ts";

test("HANA interprets explicit Arabic and English price ceilings", () => {
  assert.equal(budgetFromQuery("عايز Samsung أقل من 20 ألف"), 20_000);
  assert.equal(budgetFromQuery("موبايل تحت ٢٠ ألف"), 20_000);
  assert.equal(budgetFromQuery("phone under 20k"), 20_000);
  assert.equal(budgetFromQuery("laptop under 2 thousand"), 2_000);
  assert.equal(budgetFromQuery("phone below 200"), 200);
  assert.equal(budgetFromQuery("Samsung Galaxy 20"), null);
  assert.equal(budgetFromQuery("under 0"), null);
});
