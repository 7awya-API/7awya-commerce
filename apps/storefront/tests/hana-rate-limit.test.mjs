import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const hash = (value) => createHash("sha256").update(value).digest("hex");

test("HANA middleware handles missing guest context, trusted identity and fail-closed counters", async () => {
  const original = {
    VERCEL: process.env.VERCEL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    GT_COMMERCE_FIXTURE_MODE: process.env.GT_COMMERCE_FIXTURE_MODE,
  };
  try {
    delete process.env.VERCEL;
    process.env.GT_COMMERCE_FIXTURE_MODE = "0";
    const source = await readFile(
      new URL("../src/lib/hana-rate-limit.server.ts", import.meta.url),
      "utf8",
    );
    const compiled = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    let allowed = true;
    const calls = [];
    const module = { exports: {} };
    new Function("require", "module", "exports", compiled)(
      (id) => {
        if (id === "@tanstack/react-start")
          return { createMiddleware: () => ({ server: (fn) => fn }) };
        if (id === "@tanstack/react-start/server")
          return {
            getRequest: () =>
              new Request("https://store.invalid", { headers: { "x-forwarded-for": "spoofed" } }),
          };
        if (id.includes("native-commerce.server"))
          return {
            takeNativeHanaRequest: async (input) => {
              calls.push(input);
              return allowed;
            },
          };
        if (id === "@/lib/rate-limit") return { createRateLimit: () => ({}) };
        return require(id);
      },
      module,
      module.exports,
    );
    const { createHanaRateLimit } = module.exports;
    const next = async () => "accepted";
    assert.equal(await createHanaRateLimit(false)({ next }), "accepted");
    assert.equal(calls[0].scope, "hana-guest");
    assert.equal(calls[0].subjectHash, hash("non-vercel"));
    await assert.rejects(() => createHanaRateLimit(true)({ next }), /Unauthorized/);
    assert.equal(
      await createHanaRateLimit(true)({ next, context: { userId: "verified-user" } }),
      "accepted",
    );
    assert.equal(calls[1].scope, "hana-member");
    assert.equal(calls[1].subjectHash, hash("verified-user"));
    allowed = false;
    await assert.rejects(() => createHanaRateLimit(false)({ next }), /request limit/);
    process.env.GT_COMMERCE_FIXTURE_MODE = "1";
    process.env.VERCEL_ENV = "production";
    await assert.rejects(() => createHanaRateLimit(false)({ next }), /request limit/);
    process.env.VERCEL_ENV = "preview";
    assert.equal(await createHanaRateLimit(false)({ next }), "accepted");
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
