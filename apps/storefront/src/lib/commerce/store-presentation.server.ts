import process from "node:process";

import { STORE_DISPLAY_NAME } from "../brand";


function normalizeAnnouncementText(value: string): string {
  return value.replace(/\bSUPER\s+STORE\b/gi, STORE_DISPLAY_NAME);
}

function isSafePreviewFixture(): boolean {
  return (
    process.env.GARHY_DEPLOYMENT_ENV?.trim().toLowerCase() === "preview" &&
    process.env.GT_COMMERCE_FIXTURE_MODE === "1"
  );
}

export type PublishedVisualValue = {
  imageUrl?: string;
  backgroundColor?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  fit?: "cover" | "contain" | "fill";
  position?: "center" | "top" | "bottom" | "left" | "right";
};

export type PublishedAnnouncement = {
  id: string;
  text_ar: string;
  text_en: string;
  link_url: string | null;
  background: string;
  foreground: string;
  speed: number;
  direction: "auto" | "ltr" | "rtl";
  priority: number;
};

export type StorePresentation = {
  visualSlots: Record<string, PublishedVisualValue>;
  announcements: PublishedAnnouncement[];
};

function config() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) throw new Error("GARHY presentation service is not configured.");
  return { url, key };
}

async function rows<T>(table: string, params: Record<string, string>): Promise<T[]> {
  const { url, key } = config();
  const query = new URLSearchParams(params);
  const response = await fetch(`${url}/rest/v1/${table}?${query.toString()}`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(6_000),
  });
  if (!response.ok) throw new Error(`Read ${table} presentation failed (${response.status}).`);
  return (await response.json()) as T[];
}

export async function getPublishedStorePresentation(): Promise<StorePresentation> {
  // Worker Previews must not read production presentation rows or require production secrets.
  if (isSafePreviewFixture()) return { visualSlots: {}, announcements: [] };

  const [visualRows, announcementRows] = await Promise.all([
    rows<{ slot_key: string; published_value: PublishedVisualValue }>("store_visual_slots", {
      select: "slot_key,published_value",
      order: "slot_key.asc",
      limit: "100",
    }),
    rows<PublishedAnnouncement & { starts_at: string | null; ends_at: string | null }>(
      "store_announcements",
      {
        select:
          "id,text_ar,text_en,link_url,background,foreground,speed,direction,priority,starts_at,ends_at",
        status: "eq.published",
        order: "priority.desc,published_at.desc",
        limit: "20",
      },
    ),
  ]);

  const visualSlots = Object.fromEntries(
    visualRows.map((row) => [
      row.slot_key,
      row.published_value && typeof row.published_value === "object" ? row.published_value : {},
    ]),
  );
  const now = Date.now();
  const announcements = announcementRows
    .filter(
      (row) =>
        (!row.starts_at || Date.parse(row.starts_at) <= now) &&
        (!row.ends_at || Date.parse(row.ends_at) > now),
    )
    .map(({ starts_at: _startsAt, ends_at: _endsAt, ...row }) => ({
      ...row,
      text_ar: normalizeAnnouncementText(row.text_ar),
      text_en: normalizeAnnouncementText(row.text_en),
    }));

  return { visualSlots, announcements };
}
