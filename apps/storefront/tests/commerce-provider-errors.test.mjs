import assert from "node:assert/strict";
import test from "node:test";
import { listNativeCustomerOrders } from "../src/lib/commerce/native-commerce.server.ts";

test("commerce provider error bodies never reach customers", async () => {
  const savedFetch = globalThis.fetch;
  const names = [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GT_COMMERCE_FIXTURE_MODE",
  ];
  const saved = names.map((name) => process.env[name]);
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only-placeholder";
  process.env.GT_COMMERCE_FIXTURE_MODE = "0";
  globalThis.fetch = async () =>
    Response.json(
      { message: "private customer detail and internal credential" },
      { status: 403 },
    );
  try {
    await assert.rejects(
      listNativeCustomerOrders("a7a82f04-a325-468e-9660-7079a6ea9f0a"),
      (error) => {
        assert.match(error.message, /failed \(403\)/);
        assert.doesNotMatch(
          error.message,
          /private|credential|customer detail/,
        );
        return true;
      },
    );
  } finally {
    globalThis.fetch = savedFetch;
    names.forEach((name, index) => {
      if (saved[index] === undefined) delete process.env[name];
      else process.env[name] = saved[index];
    });
  }
});
