import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const source = (relativePath) => readFile(path.resolve("src", relativePath), "utf8");

test("public customer avatar never requires Supabase to render storefront chrome", async () => {
  const avatar = await source("components/common/customer-avatar.tsx");

  assert.match(avatar, /isSupabaseConfigured/);
  assert.match(avatar, /if \(!isSupabaseConfigured\(\)\)/);
  assert.match(avatar, /setResolvedId\(null\)/);
  assert.match(avatar, /\.catch\(\(\) =>/);
  assert.match(avatar, /try \{/);
  assert.match(avatar, /unsubscribe\?\.\(\)/);
});
