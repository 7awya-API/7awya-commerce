import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

/**
 * Minimal WebSocket shim for SSR.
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

function createSupabaseClient() {
  // Historical visual preview only. The old deployment depended on Supabase
  // variables that are intentionally not restored. Use an inert placeholder so
  // public storefront rendering can proceed without reconnecting old auth/data.
  const url =
    import.meta.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    "https://historical-preview.invalid";
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    "historical-preview-placeholder-key";

  const wsTransport = getWsTransport();

  return createBrowserClient<Database>(url, key, {
    ...(wsTransport ? { realtime: { transport: wsTransport } } : {}),
    auth: {
      storage: typeof window !== "undefined" ? localStorage : undefined,
      persistSession: false,
      autoRefreshToken: false,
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
