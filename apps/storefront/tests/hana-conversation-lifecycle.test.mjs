import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import ts from "typescript";

const require = createRequire(import.meta.url);

test("shared HANA conversation rejects malformed replies, keeps focus and aborts on unmount", async () => {
  const dom = new JSDOM("<div id='root'></div>", { url: "https://example.invalid" });
  const saved = new Map();
  for (const [key, value] of Object.entries({
    window: dom.window,
    document: dom.window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  dom.window.matchMedia = () => ({ matches: true });
  // React must detect the DOM after jsdom globals are installed; importing
  // before them incorrectly selects its legacy non-browser input polyfill.
  const { createRoot } = await import("react-dom/client");
  const browserErrors = [];
  dom.window.addEventListener("error", (event) => browserErrors.push(event.message));
  const scrollBehaviors = [];
  dom.window.HTMLElement.prototype.scrollTo = (options) => scrollBehaviors.push(options.behavior);
  let request;
  let resolve;
  const activities = [];
  const ask = (options) => {
    request = options;
    return new Promise((done) => {
      resolve = done;
    });
  };
  const source = await readFile(
    new URL("../src/components/common/hana-conversation.tsx", import.meta.url),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    (id) => {
      if (id === "@tanstack/react-router")
        return { Link: ({ children }) => React.createElement("a", null, children) };
      if (id === "lucide-react") return { Send: () => null, Trash2: () => null };
      if (id.includes("hana-store.functions")) return { askHanaStore: ask, askHanaStoreGuest: ask };
      return require(id);
    },
    module,
    module.exports,
  );
  const root = createRoot(dom.window.document.getElementById("root"));
  try {
    await act(async () =>
      root.render(
        React.createElement(module.exports.HanaConversation, {
          arabic: false,
          authenticated: true,
          expanded: true,
          inputId: "hana-page-input",
          onActivity: (activity) => activities.push(activity),
        }),
      ),
    );
    assert.equal(dom.window.document.querySelector("label").htmlFor, "hana-page-input");
    await act(async () => dom.window.document.querySelector("button").click());
    assert.equal(request.signal.aborted, false);
    assert.equal(dom.window.document.activeElement.id, "hana-page-input");
    assert.equal(dom.window.document.querySelector("input").readOnly, true);
    assert.equal(dom.window.document.querySelector("input").disabled, false);
    assert.deepEqual(browserErrors, []);
    assert.deepEqual(activities, ["thinking"]);
    assert.ok(scrollBehaviors.every((behavior) => behavior === "auto"));
    for (const response of [
      {},
      { reply: "", products: [], currency: "OMR" },
      { reply: "Published result", products: [{ price: "invented" }], currency: "OMR" },
    ]) {
      await act(async () => resolve(response));
      assert.ok(dom.window.document.querySelector('[role="alert"]'));
      assert.equal(dom.window.document.activeElement.id, "hana-page-input");
      assert.equal(dom.window.document.querySelector("input").readOnly, false);
      assert.equal(activities.at(-1), "error");
      const retry = dom.window.document.querySelector('[role="alert"] button');
      await act(async () => retry.click());
      assert.equal(dom.window.document.activeElement.id, "hana-page-input");
      assert.equal(dom.window.document.querySelector("input").readOnly, true);
    }
    await act(async () => resolve({ reply: "Published result", products: [], currency: "OMR" }));
    assert.equal(dom.window.document.querySelector('[role="alert"]'), null);
    assert.equal(dom.window.document.activeElement.id, "hana-page-input");
    assert.equal(dom.window.document.querySelector("input").readOnly, false);
    assert.equal(activities.at(-1), "idle");
    await act(async () =>
      dom.window.document.querySelector('[aria-label="Clear conversation"]').click(),
    );
    await act(async () => dom.window.document.querySelector("button").click());
    const activitiesBeforeUnmount = [...activities];
    await act(async () => root.unmount());
    assert.equal(request.signal.aborted, true);
    await act(async () => resolve({ reply: "Late reply", products: [] }));
    assert.deepEqual(activities, activitiesBeforeUnmount);
    assert.deepEqual(browserErrors, []);
    assert.equal(dom.window.document.getElementById("root").textContent, "");
  } finally {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    dom.window.close();
  }
});
