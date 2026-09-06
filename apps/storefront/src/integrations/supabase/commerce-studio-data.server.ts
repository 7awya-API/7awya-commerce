import process from "node:process";

function serviceConfig() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) throw new Error("GARHY Commerce administration is not configured.");
  return { url, key };
}

function headers() {
  const { key } = serviceConfig();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Accept: "application/json",
    Prefer: "return=representation",
  };
}

async function providerError(response: Response, label: string): Promise<never> {
  const raw = await response.text().catch(() => "");
  let message = "";
  try {
    const parsed = JSON.parse(raw) as { message?: string; code?: string };
    message = parsed.message || parsed.code || "";
  } catch {
    message = "";
  }
  throw new Error(`${label} failed (${response.status})${message ? `: ${message}` : ""}`);
}

export async function updateVisualSlotByKey<T>(
  slotKey: string,
  patch: Record<string, unknown>,
): Promise<T> {
  const { url } = serviceConfig();
  const query = new URLSearchParams({ slot_key: `eq.${slotKey}` });
  const response = await fetch(`${url}/rest/v1/store_visual_slots?${query.toString()}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(patch),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return providerError(response, "Update visual slot");
  const rows = (await response.json()) as T[];
  if (!rows[0]) throw new Error("Visual slot not found.");
  return rows[0];
}
