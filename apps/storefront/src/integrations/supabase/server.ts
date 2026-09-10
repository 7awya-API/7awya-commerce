/**
 * TanStack Start server-side Supabase client using @supabase/ssr.
 *
 * GARHY TECH PLATFORM is the single canonical Supabase backend. Runtime
 * environment variables are intentionally not allowed to redirect this client
 * to a legacy Supabase project.
 */
import { createServerClient } from "@supabase/ssr";
import { GT_SUPABASE_PUBLISHABLE_KEY, GT_SUPABASE_URL } from "./public-config";
import type { Database } from "./types";

function parseCookieHeader(header: string): { name: string; value: string }[] {
  if (!header) return [];
  return header
    .split(";")
    .map((pair) => {
      const idx = pair.indexOf("=");
      if (idx === -1) return null;
      return {
        name: pair.slice(0, idx).trim(),
        value: pair.slice(idx + 1).trim(),
      };
    })
    .filter(Boolean) as { name: string; value: string }[];
}

export type SerializedCookie = {
  name: string;
  value: string;
  options?: Record<string, unknown>;
};

export function createSupabaseServerClient(request: Request) {
  const url = GT_SUPABASE_URL;
  const key = GT_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Missing canonical GARHY TECH PLATFORM Supabase public configuration");
  }

  const cookieHeader = request.headers.get("cookie") ?? "";
  const pendingCookies: SerializedCookie[] = [];

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return parseCookieHeader(cookieHeader);
      },
      setAll(cookiesToSet) {
        pendingCookies.push(...cookiesToSet);
      },
    },
  });

  return { supabase, cookiesToSet: pendingCookies };
}
