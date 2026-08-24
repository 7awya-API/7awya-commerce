import { createBrowserClient } from "@supabase/ssr";
import { GT_SUPABASE_PUBLISHABLE_KEY, GT_SUPABASE_URL } from "./public-config";
import type { Database } from "./types";

/**
 * Minimal WebSocket shim for SSR runtimes where globalThis.WebSocket is absent.
 * Auth REST operations (getSession, signIn) are unaffected.
 */
function getWsTransport(): typeof WebSocket | undefined {
  if (typeof globalThis.WebSocket !== "undefined") return undefined;
  return class MinimalWS extends EventTarget {
    static CONNECTING = 0 as const;
    static OPEN = 1 as const;
    static CLOSING = 2 as const;
    static CLOSED = 3 as const;
    readyState: number = 3;
    url = "";
    protocol = "";
    extensions = "";
    bufferedAmount = 0;
    binaryType: BinaryType = "blob";
    onopen: ((this: WebSocket, ev: Event) => unknown) | null = null;
    onmessage: ((this: WebSocket, ev: MessageEvent) => unknown) | null = null;
    onerror: ((this: WebSocket, ev: Event) => unknown) | null = null;
    onclose: ((this: WebSocket, ev: CloseEvent) => unknown) | null = null;
    close() {}
    send() {}
  } as unknown as typeof WebSocket;
}

function serverEnv(name: "SUPABASE_URL" | "SUPABASE_PUBLISHABLE_KEY"): string {
  if (typeof process === "undefined" || !process.env) return "";
  return process.env[name] || "";
}

function getSupabasePublicConfig() {
  return {
    url: import.meta.env.VITE_SUPABASE_URL || serverEnv("SUPABASE_URL") || GT_SUPABASE_URL,
    key:
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      serverEnv("SUPABASE_PUBLISHABLE_KEY") ||
      GT_SUPABASE_PUBLISHABLE_KEY,
  };
}

/**
 * Supabase supports authentication/account features, but it is not required to
 * render the public WooCommerce storefront. Public commerce server functions
 * must therefore be able to run when Supabase is intentionally unconfigured.
 */
export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabasePublicConfig();
  return Boolean(url && key);
}

function createSupabaseClient() {
  const { url, key } = getSupabasePublicConfig();

  if (!url || !key) {
    const missing = [
      ...(!url ? ["SUPABASE_URL"] : []),
      ...(!key ? ["SUPABASE_PUBLISHABLE_KEY"] : []),
    ];
    throw new Error(`Missing Supabase env var(s): ${missing.join(", ")}`);
  }

  const wsTransport = getWsTransport();

  return createBrowserClient<Database>(url, key, {
    ...(wsTransport ? { realtime: { transport: wsTransport } } : {}),
    auth: {
      storage: typeof window !== "undefined" ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | undefined;

export const supabase = new Proxy({} as ReturnType<typeof createSupabaseClient>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});
