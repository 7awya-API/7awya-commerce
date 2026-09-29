import assert from "node:assert/strict";
import test from "node:test";

import {
  findNativeCustomerOrder,
  listNativeCustomerOrders,
} from "../src/lib/commerce/native-commerce.server.ts";

const owner = "a7a82f04-a325-468e-9660-7079a6ea9f0a";

test("customer order reads require a verified-shaped owner ID", async () => {
  await assert.rejects(listNativeCustomerOrders("not-a-user"), /identity/);
  await assert.rejects(findNativeCustomerOrder("not-a-user", 1), /identity/);
});

test("commerce fixture does not invent customer orders", async () => {
  const savedFixture = process.env.GT_COMMERCE_FIXTURE_MODE;
  process.env.GT_COMMERCE_FIXTURE_MODE = "1";
  try {
    assert.deepEqual(await listNativeCustomerOrders(owner), []);
    assert.equal(await findNativeCustomerOrder(owner, 123), null);
  } finally {
    if (savedFixture === undefined) delete process.env.GT_COMMERCE_FIXTURE_MODE;
    else process.env.GT_COMMERCE_FIXTURE_MODE = savedFixture;
  }
});

test("customer order reads filter by owner and order number", async () => {
  const savedFetch = globalThis.fetch;
  const savedUrl = process.env.SUPABASE_URL;
  const savedKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const savedFixture = process.env.GT_COMMERCE_FIXTURE_MODE;
  const requests = [];
  process.env.GT_COMMERCE_FIXTURE_MODE = "0";
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only-not-a-secret";
  globalThis.fetch = async (url) => {
    requests.push(new URL(url));
    return Response.json([]);
  };
  try {
    assert.deepEqual(await listNativeCustomerOrders(owner), []);
    assert.equal(await findNativeCustomerOrder(owner, 123), null);
    assert.equal(requests.length, 2);
    assert.equal(requests[0].pathname, "/rest/v1/commerce_orders");
    for (const request of requests) {
      assert.equal(request.searchParams.get("customer_id"), `eq.${owner}`);
      assert.equal(
        request.searchParams.get("select"),
        "order_number,status,payment_status,total,currency_code,created_at",
      );
    }
    assert.equal(requests[1].searchParams.get("order_number"), "eq.123");
  } finally {
    globalThis.fetch = savedFetch;
    if (savedUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = savedUrl;
    if (savedKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = savedKey;
    if (savedFixture === undefined) delete process.env.GT_COMMERCE_FIXTURE_MODE;
    else process.env.GT_COMMERCE_FIXTURE_MODE = savedFixture;
  }
});
