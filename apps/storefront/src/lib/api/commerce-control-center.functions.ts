import { createServerFn } from "@tanstack/react-start";

import { requireAdmin } from "@/integrations/supabase/admin-guard";
import { adminCount, adminSelect } from "@/integrations/supabase/admin.server";

type VisualSlotSummary = {
  slot_key: string;
  label_ar: string;
  label_en: string;
  slot_type: "background" | "hero" | "card" | "banner" | "section";
  published_at: string | null;
  updated_at: string;
};

type AnnouncementSummary = {
  id: string;
  text_ar: string;
  text_en: string;
  status: "draft" | "published" | "archived";
  speed: number;
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
  published_at: string | null;
  updated_at: string;
};

export type CommerceControlActivity = {
  id: number;
  actor_type: string;
  actor_id: string | null;
  action: string;
  object_type: string | null;
  object_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export const getCommerceControlCenterSnapshot = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const [
      productCount,
      activeProductCount,
      draftProductCount,
      lowStockProductCount,
      categoryCount,
      brandCount,
      mediaCount,
      visualSlots,
      announcements,
      recentActivity,
    ] = await Promise.all([
      adminCount("commerce_products"),
      adminCount("commerce_products", { status: "eq.active", is_active: "eq.true" }),
      adminCount("commerce_products", { status: "eq.draft" }),
      adminCount("commerce_products", {
        status: "eq.active",
        is_active: "eq.true",
        stock_quantity: "lte.5",
      }),
      adminCount("commerce_categories"),
      adminCount("commerce_brands"),
      adminCount("store_media_assets", { status: "neq.archived" }),
      adminSelect<VisualSlotSummary>("store_visual_slots", {
        select: "slot_key,label_ar,label_en,slot_type,published_at,updated_at",
        order: "slot_type.asc,slot_key.asc",
        limit: "250",
      }),
      adminSelect<AnnouncementSummary>("store_announcements", {
        select:
          "id,text_ar,text_en,status,speed,priority,starts_at,ends_at,published_at,updated_at",
        status: "neq.archived",
        order: "priority.desc,updated_at.desc",
        limit: "250",
      }),
      adminSelect<CommerceControlActivity>("commerce_audit_log", {
        select:
          "id,actor_type,actor_id,action,object_type,object_id,metadata,created_at",
        order: "created_at.desc,id.desc",
        limit: "12",
      }),
    ]);

    const visualByType = visualSlots.reduce(
      (totals, slot) => {
        totals[slot.slot_type] += 1;
        return totals;
      },
      { background: 0, hero: 0, card: 0, banner: 0, section: 0 },
    );

    return {
      products: {
        total: productCount,
        active: activeProductCount,
        draft: draftProductCount,
        lowStock: lowStockProductCount,
      },
      taxonomy: {
        categories: categoryCount,
        brands: brandCount,
      },
      presentation: {
        totalVisualSlots: visualSlots.length,
        publishedVisualSlots: visualSlots.filter((slot) => Boolean(slot.published_at)).length,
        byType: visualByType,
        announcements: announcements.length,
        publishedAnnouncements: announcements.filter((item) => item.status === "published").length,
        draftAnnouncements: announcements.filter((item) => item.status === "draft").length,
        mediaAssets: mediaCount,
      },
      visualSlots,
      announcements,
      recentActivity,
      generatedAt: new Date().toISOString(),
    };
  });
