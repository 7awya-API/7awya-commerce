import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

test("protected route denial loads a sign-in document and retains server session verification", async () => {
  const source = await readFile(
    new URL("../src/routes/_authenticated/route.tsx", import.meta.url),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const user = { id: "verified-test-user" };
  for (const scenario of [
    { configured: false, user: null },
    { configured: true, user: null },
    { configured: true, user, invalid: true },
    { configured: true, user, revoked: true },
    { configured: true, user },
  ]) {
    let serverChecks = 0;
    const module = { exports: {} };
    new Function("require", "module", "exports", compiled)(
      (id) => {
        if (id === "react/jsx-runtime") return { jsx: () => null };
        if (id === "@tanstack/react-router")
          return {
            createFileRoute: () => (options) => options,
            Outlet: () => null,
            redirect: (options) => options,
          };
        if (id === "@/lib/api/auth.functions")
          return {
            verifyAuthenticated: async () => {
              serverChecks++;
              if (scenario.revoked) throw new Error("Session revoked");
            },
          };
        if (id === "@/integrations/supabase/client")
          return {
            isSupabaseConfigured: () => scenario.configured,
            supabase: {
              auth: {
                getUser: async () => ({
                  data: { user: scenario.user },
                  error: scenario.invalid ? new Error("Invalid session") : null,
                }),
              },
            },
          };
        throw new Error(`Unexpected dependency: ${id}`);
      },
      module,
      module.exports,
    );
    const location = { pathname: "/account/orders", searchStr: "?page=2" };
    const denied = !scenario.configured || !scenario.user || scenario.invalid || scenario.revoked;
    if (denied) {
      await assert.rejects(module.exports.Route.beforeLoad({ location }), (redirect) => {
        assert.equal(redirect.to, "/auth");
        assert.deepEqual(redirect.search, { next: "/account/orders?page=2" });
        assert.equal(redirect.reloadDocument, true);
        return true;
      });
    } else {
      assert.deepEqual(await module.exports.Route.beforeLoad({ location }), { user });
    }
    assert.equal(serverChecks, scenario.configured && scenario.user && !scenario.invalid ? 1 : 0);
  }
});


test("Vercel Preview auth fails closed without an isolated Supabase binding", async () => {
  const [publicConfig, viteConfig] = await Promise.all([
    readFile(new URL("../src/integrations/supabase/public-config.ts", import.meta.url), "utf8"),
    readFile(new URL("../vite.config.ts", import.meta.url), "utf8"),
  ]);

  assert.match(viteConfig, /import\.meta\.env\.GT_VERCEL_ENV/);
  assert.match(viteConfig, /process\.env\.VERCEL_ENV/);
  assert.match(publicConfig, /isVercelPreview\s*=\s*import\.meta\.env\.GT_VERCEL_ENV\s*===\s*["']preview["']/);
  assert.match(publicConfig, /isVercelPreview\s*\?\s*previewSupabaseUrl/);
  assert.match(publicConfig, /isVercelPreview\s*\?\s*previewPublishableKey/);
  assert.doesNotMatch(
    publicConfig,
    /import\.meta\.env\.VITE_SUPABASE_URL\s*\|\|\s*["']https:\/\/zuvcvsrmrhgybgwkuvfo\.supabase\.co["']/,
  );
});
