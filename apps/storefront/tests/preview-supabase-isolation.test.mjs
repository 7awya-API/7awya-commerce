import assert from "node:assert/strict";
import test from "node:test";

import { assertPreviewSupabaseUrlIsIsolated } from "../src/integrations/supabase/preview-isolation.ts";

const productionUrl = "https://zuvcvsrmrhgybgwkuvfo.supabase.co";
const isolatedPreviewUrl = "https://fgxdgfrifkdayyjyvnes.supabase.co";

test("Preview rejects the shared Production Supabase project", () => {
  assert.throws(
    () => assertPreviewSupabaseUrlIsIsolated(productionUrl, "preview"),
    /Preview Supabase isolation violation/,
  );
});

test("Production keeps the canonical Supabase project available", () => {
  assert.equal(assertPreviewSupabaseUrlIsIsolated(productionUrl, "production"), productionUrl);
});

test("Preview accepts the isolated PR Supabase project", () => {
  assert.equal(
    assertPreviewSupabaseUrlIsIsolated(isolatedPreviewUrl, "preview"),
    isolatedPreviewUrl,
  );
});

test("missing Preview bindings remain missing instead of falling back", () => {
  assert.equal(assertPreviewSupabaseUrlIsIsolated("  ", "preview"), "");
});

test("malformed Supabase URLs fail closed", () => {
  assert.throws(
    () => assertPreviewSupabaseUrlIsIsolated("not-a-url", "preview"),
    /Invalid Supabase URL configuration/,
  );
});
