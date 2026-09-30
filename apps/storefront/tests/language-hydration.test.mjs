import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const src = fileURLToPath(new URL("../src/", import.meta.url));
const modules = new Map();
function loadSource(file) {
  if (modules.has(file)) return modules.get(file).exports;
  const module = { exports: {} };
  modules.set(file, module);
  const compiled = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
    },
  }).outputText;
  new Function("require", "module", "exports", compiled)(
    (id) => {
      if (id.startsWith("@/")) return loadSource(path.join(src, `${id.slice(2)}.ts`));
      if (id.startsWith(".")) return loadSource(path.resolve(path.dirname(file), `${id}.ts`));
      return require(id);
    }, module, module.exports,
  );
  return module.exports;
}

test("stored language changes before hydration preserve server text and release subscriptions", async () => {
  const { useLanguage } = loadSource(path.join(src, "hooks/use-language.ts"));
  const i18n = loadSource(path.join(src, "lib/i18n.ts")).default;
  const Probe = () => {
    const { locale, dir, t } = useLanguage();
    return React.createElement("div", { "data-locale": locale, dir }, t("nav.home"));
  };
  await i18n.changeLanguage("ar-SA");
  const html = renderToString(React.createElement(Probe));
  assert.match(html, /data-locale="ar-SA"/);
  // A mounted sibling may restore the stored preference before a streamed
  // boundary hydrates. Render that boundary against the same server snapshot.
  await i18n.changeLanguage("en");
  const dom = new JSDOM(`<div id="root">${html}</div>`, { url: "https://example.invalid" });
  dom.window.localStorage.setItem("gt.ui-language.v1", "en");
  const saved = new Map();
  for (const [key, value] of Object.entries({
    window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  const active = new Set();
  const on = i18n.on.bind(i18n);
  const off = i18n.off.bind(i18n);
  i18n.on = (event, listener) => {
    if (event === "languageChanged") active.add(listener);
    return on(event, listener);
  };
  i18n.off = (event, listener) => {
    if (event === "languageChanged") active.delete(listener);
    return off(event, listener);
  };
  const errors = [];
  let root;
  try {
    await act(async () => {
      root = hydrateRoot(dom.window.document.getElementById("root"), React.createElement(Probe), {
        onRecoverableError: (error) => errors.push(error.message),
      });
    });
    assert.deepEqual(errors, []);
    assert.equal(dom.window.document.querySelector("[data-locale]").dataset.locale, "en");
    assert.equal(dom.window.document.querySelector("[data-locale]").textContent, "Home");
    await act(async () => root.unmount());
    root = null;
    assert.equal(active.size, 0);
  } finally {
    if (root) await act(async () => root.unmount());
    i18n.on = on;
    i18n.off = off;
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    dom.window.close();
    await i18n.changeLanguage("ar-SA");
  }
});
