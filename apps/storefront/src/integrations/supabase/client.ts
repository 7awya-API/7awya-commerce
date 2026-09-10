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

function getSupabasePublicConfig() {
  return {
    url: GT_SUPABASE_URL,
    key: GT_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabasePublicConfig();
  return Boolean(url && key);
}

function createSupabaseClient() {
  const { url, key } = getSupabasePublicConfig();

  if (!url || !key) {
    throw new Error("Missing canonical GARHY TECH PLATFORM Supabase public configuration");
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
