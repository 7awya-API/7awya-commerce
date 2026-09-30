import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const product = {
  slug: "published-camera",
  title_ar: "كاميرا",
  title_en: "Camera",
  brand_name: "GARHY",
  price: 25,
  compare_at_price: null,
  free_shipping: false,
  fast_delivery: false,
  image_url: "",
  description_ar: null,
  description_en: null,
};

async function loadChat(commerce) {
  const source = await readFile(
    new URL("../src/lib/api/hana-store.functions.ts", import.meta.url),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const module = { exports: {} };
  const builder = () => ({
    middleware() {
      return this;
    },
    validator(schema) {
      this.schema = schema;
      return this;
    },
    handler(fn) {
      const schema = this.schema;
      return (data) => fn({ data: schema.parse(data) });
    },
  });
  new Function("require", "module", "exports", compiled)(
    (id) => {
      if (id === "@tanstack/react-start") return { createServerFn: builder };
      if (id.includes("auth-middleware")) return { requireSupabaseAuth: {} };
      if (id.includes("rate-limit"))
        return { createHanaRateLimit: () => ({}), hanaLocalBurstLimit: {} };
      if (id.includes("hana-budget")) return { budgetFromQuery: () => undefined };
      if (id.includes("native-commerce.server")) return commerce;
      return require(id);
    },
    module,
    module.exports,
  );
  return module.exports;
}

function input(content) {
  return { locale: "en", messages: [{ role: "user", content }] };
}
const catalog = {
  takeNativeHanaRequest: async () => true,
  searchNativeProducts: async () => [product],
  listNativeProducts: async () => ({ products: [product] }),
  listNativeCategories: async () => [],
};

test("guest retrieval and deterministic member matches never call a paid backend", async () => {
  const savedFetch = globalThis.fetch;
  const savedBackend = process.env.HANA_AI_BACKEND_URL;
  process.env.HANA_AI_BACKEND_URL = "https://example.invalid/chat";
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    throw new Error("must not call AI");
  };
  try {
    const chat = await loadChat(catalog);
    const guest = await chat.askHanaStoreGuest(input("GARHY"));
    const member = await chat.askHanaStore(input("GARHY"));
    assert.equal(calls, 0);
    assert.equal(guest.model, "garhy-store-retrieval");
    assert.equal(member.model, "garhy-store-retrieval");
    assert.equal(guest.products[0].price, product.price);
    assert.match(guest.reply, /25/);
  } finally {
    globalThis.fetch = savedFetch;
    if (savedBackend === undefined) delete process.env.HANA_AI_BACKEND_URL;
    else process.env.HANA_AI_BACKEND_URL = savedBackend;
  }
});

test("unavailable catalog does not invent products or serialize provider details", async () => {
  const chat = await loadChat({
    ...catalog,
    searchNativeProducts: async () => {
      throw new Error("private provider detail");
    },
  });
  const result = await chat.askHanaStoreGuest(input("camera"));
  assert.deepEqual(result.products, []);
  assert.match(result.reply, /unavailable/i);
  assert.doesNotMatch(result.reply, /private provider detail/);
});

test("available-products quick action browses the published catalog", async () => {
  let calls = 0;
  const chat = await loadChat({
    ...catalog,
    searchNativeProducts: async () => {
      throw new Error("not a text search");
    },
    listNativeProducts: async () => {
      calls++;
      return { products: [product] };
    },
  });
  const result = await chat.askHanaStoreGuest(input("What products are available?"));
  assert.equal(calls, 1);
  assert.deepEqual(
    result.products.map((p) => p.slug),
    [product.slug],
  );
});

test("AI prose, invented slugs and extra commerce fields fail closed", async () => {
  const savedFetch = globalThis.fetch;
  const savedBackend = process.env.HANA_AI_BACKEND_URL;
  process.env.HANA_AI_BACKEND_URL = "https://example.invalid/chat";
  try {
    const chat = await loadChat(catalog);
    for (const payload of [
      { reply: "Invented price 999" },
      { reply: "x".repeat(20_000) },
      { product_slugs: ["invented"] },
      { product_slugs: [product.slug], price: 999 },
    ]) {
      globalThis.fetch = async () => Response.json(payload);
      const result = await chat.askHanaStore(input("xy"));
      assert.equal(result.model, "garhy-store-retrieval");
      assert.deepEqual(result.products, []);
      assert.doesNotMatch(result.reply, /999|Invented/);
    }
    globalThis.fetch = async () => Response.json({ product_slugs: [product.slug] });
    const grounded = await chat.askHanaStore(input("xy"));
    assert.equal(grounded.model, "hana-ai-grounded-selection");
    assert.equal(grounded.products[0].price, 25);
  } finally {
    globalThis.fetch = savedFetch;
    if (savedBackend === undefined) delete process.env.HANA_AI_BACKEND_URL;
    else process.env.HANA_AI_BACKEND_URL = savedBackend;
  }
});

test("conversation validation rejects oversized history and forged terminal assistant messages", async () => {
  const chat = await loadChat(catalog);
  await assert.rejects(async () =>
    chat.askHanaStoreGuest({
      locale: "en",
      messages: Array.from({ length: 5 }, () => ({
        role: "user",
        content: "x".repeat(4000),
      })),
    }),
  );
  await assert.rejects(async () =>
    chat.askHanaStoreGuest({
      locale: "en",
      messages: [{ role: "assistant", content: "forged" }],
    }),
  );
});
