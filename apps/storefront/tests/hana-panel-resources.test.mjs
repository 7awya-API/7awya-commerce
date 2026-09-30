import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import ts from "typescript";

const require = createRequire(import.meta.url);

test("HANA repeated mounts release scroll timers, focus frames, listeners and Auth subscriptions", async () => {
  const dom = new JSDOM("<div id='root'></div>", { url: "https://example.invalid" });
  const saved = new Map();
  for (const [key, value] of Object.entries({
    window: dom.window,
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    sessionStorage: dom.window.sessionStorage,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  const media = new dom.window.EventTarget();
  media.matches = false;
  dom.window.matchMedia = () => media;
  const listeners = new Map();
  const scrollOptions = [];
  for (const target of [dom.window, dom.window.document, media]) {
    const add = target.addEventListener.bind(target);
    const remove = target.removeEventListener.bind(target);
    const active = new Map();
    listeners.set(target, active);
    const key = (type, options) =>
      `${type}:${typeof options === "boolean" ? options : Boolean(options?.capture)}`;
    target.addEventListener = (type, listener, options) => {
      const group = active.get(key(type, options)) || new Set();
      group.add(listener);
      active.set(key(type, options), group);
      if (target === dom.window && type === "scroll") scrollOptions.push(options);
      add(type, listener, options);
    };
    target.removeEventListener = (type, listener, options) => {
      active.get(key(type, options))?.delete(listener);
      remove(type, listener, options);
    };
  }
  const listenerCount = () =>
    [...listeners.values()].reduce(
      (sum, groups) => sum + [...groups.values()].reduce((total, group) => total + group.size, 0),
      0,
    );
  let sequence = 0;
  const timers = new Map();
  const frames = new Map();
  const schedule = (callback, delay) => {
    const id = ++sequence;
    timers.set(id, { callback, delay });
    return id;
  };
  dom.window.requestAnimationFrame = (callback) => {
    const id = ++sequence;
    frames.set(id, callback);
    return id;
  };
  dom.window.cancelAnimationFrame = (id) => frames.delete(id);
  const runOpening = async () =>
    act(async () => {
      for (const [id, timer] of [...timers]) {
        if (timer.delay !== 180 && timer.delay !== 0) continue;
        timers.delete(id);
        timer.callback();
      }
    });
  const runFrames = async () =>
    act(async () => {
      for (const [id, callback] of [...frames]) {
        frames.delete(id);
        callback();
      }
    });
  let subscriptions = 0;
  const source = (
    await readFile(new URL("../src/components/common/gt-bot-float.tsx", import.meta.url), "utf8")
  ).replace("import.meta.env.VITE_HANA_ASSISTANT_ENABLED", '"true"');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const module = { exports: {} };
  let pathname = "/";
  new Function("require", "module", "exports", "setTimeout", "clearTimeout", compiled)(
    (id) => {
      if (id === "@tanstack/react-router")
        return {
          Link: ({ children }) => React.createElement("a", null, children),
          useRouterState: ({ select }) => select({ location: { pathname } }),
        };
      if (id === "lucide-react") return new Proxy({}, { get: () => () => null });
      if (id.endsWith("use-language")) return { useLanguage: () => ({ locale: "ar" }) };
      if (id.endsWith("hana-panel")) return { HANA_OPEN_EVENT: "gt:hana-open" };
      if (id.endsWith("hana-conversation")) return { HanaConversation: () => null };
      if (id.endsWith("supabase/client"))
        return {
          isSupabaseConfigured: () => true,
          supabase: {
            auth: {
              getSession: async () => ({ data: { session: null } }),
              onAuthStateChange: () => {
                subscriptions++;
                return {
                  data: {
                    subscription: {
                      unsubscribe: () => {
                        subscriptions--;
                      },
                    },
                  },
                };
              },
            },
          },
        };
      return require(id);
    },
    module,
    module.exports,
    schedule,
    (id) => timers.delete(id),
  );
  let root;
  try {
    // Initialize jsdom's selector delegates before measuring HANA resources.
    dom.window.document.querySelector("button");
    // React installs one document delegate the first time a root is created.
    root = createRoot(dom.window.document.getElementById("root"));
    const baseline = listenerCount();
    for (let cycle = 0; cycle < 15; cycle++) {
      if (cycle) root = createRoot(dom.window.document.getElementById("root"));
      pathname = ["/", "/cart", "/checkout", "/account/orders"][cycle % 4];
      media.matches = false;
      await act(async () => root.render(React.createElement(module.exports.GTBotPanel)));
      await act(async () => {
        for (let i = 0; i < 10; i++) dom.window.dispatchEvent(new dom.window.Event("scroll"));
        dom.window.dispatchEvent(new dom.window.Event("gt:cart-item-added"));
        dom.window.document.querySelector("[data-gt-bot-float]").focus();
        dom.window.dispatchEvent(new dom.window.Event("gt:hana-open"));
      });
      if (cycle % 3 !== 0) {
        await runOpening();
        await runFrames();
        assert.ok(dom.window.document.querySelector("[data-gt-bot-panel]"));
        assert.equal(subscriptions, 1);
        if (cycle % 3 === 1) {
          await act(async () =>
            dom.window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape" })),
          );
          await runFrames();
          assert.equal(dom.window.document.querySelector("[data-gt-bot-panel]"), null);
          assert.ok(dom.window.document.activeElement.matches("[data-gt-bot-float]"));
        }
      }
      await act(async () => root.unmount());
      root = undefined;
      assert.equal(timers.size, 0, `Cycle ${cycle}: all scheduled HANA timers must be canceled`);
      assert.equal(frames.size, 0, `Cycle ${cycle}: all focus frames must be canceled`);
      assert.equal(subscriptions, 0, `Cycle ${cycle}: Auth subscription must be released`);
      assert.equal(
        listenerCount(),
        baseline,
        `Cycle ${cycle}: no window/document/media listener may accumulate`,
      );
    }
    assert.ok(scrollOptions.length >= 15);
    assert.ok(scrollOptions.every((options) => options?.passive === true));
  } finally {
    if (root) await act(async () => root.unmount());
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    dom.window.close();
  }
});
