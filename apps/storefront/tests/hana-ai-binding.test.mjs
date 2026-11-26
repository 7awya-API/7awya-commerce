import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("HANA Market is wired to the Cloudflare Workers AI runtime binding", async () => {
  const source = await readFile("src/lib/api/hana-store.functions.ts", "utf8");
  const vite = await readFile("vite.config.ts", "utf8");
  const nodeShim = await readFile("src/lib/ai/cloudflare-workers.node.ts", "utf8");

  assert.match(source, /cloudflare:workers/);
  assert.match(source, /@cf\/openai\/gpt-oss-120b/);
  assert.match(source, /binding\.run\(HANA_WORKERS_AI_MODEL/);
  assert.match(source, /max_tokens: 600/);
  assert.match(source, /temperature: 0\.25/);
  assert.match(source, /catalogSummary\(products\)/);
  assert.match(source, /data\.messages\.slice\(-8\)/);
  assert.match(vite, /ai: \{ binding: "AI" \}/);
  assert.match(vite, /previews: \{[\s\S]*?ai: \{ binding: "AI" \}/);
  assert.match(vite, /cloudflare:workers/);
  assert.match(nodeShim, /AI: undefined/);
});
