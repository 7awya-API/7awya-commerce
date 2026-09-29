import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

test("per-process rate limits reject excess calls, recover after expiry and bound active buckets", async () => {
  const source = await readFile(
    new URL("../src/lib/rate-limit.ts", import.meta.url),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  let ip = "test-client";
  const module = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    (id) => {
      if (id === "@tanstack/react-start")
        return { createMiddleware: () => ({ server: (fn) => fn }) };
      if (id === "@tanstack/react-start/server")
        return {
          getRequest: () =>
            new Request("https://example.invalid", {
              headers: { "x-forwarded-for": ip },
            }),
        };
      if (id === "./observability") return { logWarn: () => undefined };
      throw new Error(`Unexpected dependency: ${id}`);
    },
    module,
    module.exports,
  );
  const middleware = module.exports.createRateLimit({
    name: "test",
    limit: 2,
    windowMs: 1000,
  });
  const next = () => "allowed";
  const savedNow = Date.now;
  let now = 10_000;
  Date.now = () => now;
  try {
    assert.equal(await middleware({ next }), "allowed");
    assert.equal(await middleware({ next }), "allowed");
    await assert.rejects(middleware({ next }), /Too many requests/);
    now += 1001;
    assert.equal(await middleware({ next }), "allowed");
    let rejected = 0;
    for (let i = 0; i < 5000; i++) {
      ip = `capacity-client-${i}`;
      try {
        await middleware({ next });
      } catch {
        rejected++;
      }
    }
    assert.equal(rejected, 1);
    ip = "another-active-client";
    await assert.rejects(middleware({ next }), /Too many requests/);
    now += 1001;
    assert.equal(await middleware({ next }), "allowed");
  } finally {
    Date.now = savedNow;
  }
});
