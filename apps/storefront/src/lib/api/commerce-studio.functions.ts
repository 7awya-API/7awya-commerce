import { randomUUID } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireAdmin } from "@/integrations/supabase/admin-guard";
import { createStoreMediaUploadTicket } from "@/integrations/supabase/admin-media.server";
import { adminInsert, adminSelect, adminUpdate } from "@/integrations/supabase/admin.server";
import { updateVisualSlotByKey } from "@/integrations/supabase/commerce-studio-data.server";

const productBadgeSchema = z.enum(["best-seller", "trending", "new", "limited"]);
const productStatusSchema = z.enum(["draft", "active", "archived"]);
const mediaKindSchema = z.enum([
  "product",
  "background",
  "hero",
  "banner",
  "card",
  "category",
  "other",
]);

function isHttpsOrBlank(value: string): boolean {
  if (!value) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isSafeInternalOrHttps(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return isHttpsOrBlank(value);
}

const httpsUrlSchema = z.string().trim().max(2048).refine(isHttpsOrBlank, "HTTPS URL required");
const optionalLinkSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isSafeInternalOrHttps, "Use a relative store path or HTTPS URL");
const entityIdSchema = z
  .string()
  .regex(/^\d+$/)
  .refine((value) => Number.isSafeInteger(Number(value)) && Number(value) > 0, "Invalid reference id");

const productInputSchema = z.object({
  id: z.string().regex(/^\d+$/).optional(),
  sku: z.string().trim().max(120).nullable().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  titleAr: z.string().trim().min(1).max(240),
  titleEn: z.string().trim().min(1).max(240),
  descriptionAr: z.string().trim().max(12_000).nullable().optional(),
  descriptionEn: z.string().trim().max(12_000).nullable().optional(),
  brandId: entityIdSchema.nullable().optional(),
  brandName: z.string().trim().max(180).nullable().optional(),
  categoryId: entityIdSchema.nullable().optional(),
  price: z.number().finite().min(0).max(100_000_000),
  compareAtPrice: z.number().finite().min(0).max(100_000_000).nullable().optional(),
  currencyCode: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/)
    .default("OMR"),
  primaryImageUrl: httpsUrlSchema.default(""),
  galleryUrls: z
    .array(httpsUrlSchema)
    .max(12)
    .default([])
    .transform((values) => [...new Set(values.filter(Boolean))]),
  stockQuantity: z.number().int().min(0).max(1_000_000_000).default(0),
  badge: productBadgeSchema.nullable().optional(),
  freeShipping: z.boolean().default(false),
  fastDelivery: z.boolean().default(false),
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  newArrival: z.boolean().default(false),
  trending: z.boolean().default(false),
  recommended: z.boolean().default(false),
  merchandisingRank: z.number().int().min(-1_000_000).max(1_000_000).default(0),
  status: productStatusSchema.default("draft"),
});

const productWriterInputSchema = z
  .object({
    productId: z.string().regex(/^\d+$/).optional(),
    titleAr: z.string().trim().max(240).default(""),
    titleEn: z.string().trim().max(240).default(""),
    brandName: z.string().trim().max(180).default(""),
    sku: z.string().trim().max(120).default(""),
    price: z.number().finite().min(0).max(100_000_000).optional(),
    currencyCode: z
      .string()
      .trim()
      .regex(/^[A-Z]{3}$/)
      .default("OMR"),
    descriptionAr: z.string().trim().max(8_000).default(""),
    descriptionEn: z.string().trim().max(8_000).default(""),
  })
  .refine((value) => Boolean(value.titleAr || value.titleEn || value.sku || value.brandName), {
    message: "Add a product name, SKU or brand before generating AI copy.",
  });

const visualValueSchema = z.object({
  imageUrl: httpsUrlSchema.default(""),
  backgroundColor: z.string().trim().max(32).default(""),
  overlayColor: z.string().trim().max(32).default(""),
  overlayOpacity: z.number().finite().min(0).max(1).default(0),
  fit: z.enum(["cover", "contain", "fill"]).default("cover"),
  position: z.enum(["center", "top", "bottom", "left", "right"]).default("center"),
});

const visualDraftSchema = z.object({
  slotKey: z.string().trim().min(1).max(160),
  value: visualValueSchema,
});

const announcementInputSchema = z.object({
  id: z.string().uuid().optional(),
  textAr: z.string().trim().min(1).max(500),
  textEn: z.string().trim().min(1).max(500),
  linkUrl: optionalLinkSchema.default(""),
  background: z.string().trim().min(1).max(64).default("#101114"),
  foreground: z.string().trim().min(1).max(64).default("#ffffff"),
  speed: z.number().int().min(8).max(120).default(28),
  direction: z.enum(["auto", "ltr", "rtl"]).default("auto"),
  priority: z.number().int().min(-10_000).max(10_000).default(0),
  startsAt: z.string().datetime({ offset: true }).nullable().optional(),
  endsAt: z.string().datetime({ offset: true }).nullable().optional(),
});

const finalizeMediaSchema = z.object({
  bucket: z.literal("store-media"),
  path: z
    .string()
    .trim()
    .min(1)
    .max(800)
    .regex(/^[a-z][a-z0-9-]*\/\d{4}\/\d{2}\/[a-f0-9-]+\.(?:webp|png|jpg|avif)$/),
  publicUrl: httpsUrlSchema.refine(Boolean, "Public media URL required"),
  originalFilename: z.string().trim().min(1).max(255),
  mimeType: z.enum(["image/webp", "image/png", "image/jpeg", "image/avif"]),
  byteSize: z
    .number()
    .int()
    .min(1)
    .max(12 * 1024 * 1024),
  width: z.number().int().min(1).max(20_000).nullable().optional(),
  height: z.number().int().min(1).max(20_000).nullable().optional(),
  kind: mediaKindSchema,
  altAr: z.string().trim().max(500).default(""),
  altEn: z.string().trim().max(500).default(""),
});

export type CommerceAdminProduct = {
  id: number;
  sku: string | null;
  slug: string;
  title_ar: string;
  title_en: string;
  description_ar: string | null;
  description_en: string | null;
  brand_id: number | string | null;
  brand_name: string | null;
  category_id: number | string | null;
  price: number | string;
  compare_at_price: number | string | null;
  currency_code: string;
  primary_image_url: string;
  gallery_urls: string[];
  badge: "best-seller" | "trending" | "new" | "limited" | null;
  stock_quantity: number;
  free_shipping: boolean;
  fast_delivery: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  is_recommended: boolean;
  merchandising_rank: number;
  status: "draft" | "active" | "archived";
  is_active: boolean;
  updated_at: string;
};

export type CommerceCategoryOption = {
  id: number | string;
  slug: string;
  name_ar: string;
  name_en: string;
  is_active: boolean;
};

export type CommerceBrandOption = {
  id: number | string;
  slug: string;
  name: string;
  name_ar: string | null;
  name_en: string | null;
  is_active: boolean;
};

export type CommerceVisualSlot = {
  slot_key: string;
  label_ar: string;
  label_en: string;
  slot_type: "background" | "hero" | "card" | "banner" | "section";
  draft_value: z.infer<typeof visualValueSchema> | Record<string, never>;
  published_value: z.infer<typeof visualValueSchema> | Record<string, never>;
  updated_at: string;
  published_at: string | null;
};

export type CommerceAnnouncement = {
  id: string;
  text_ar: string;
  text_en: string;
  link_url: string | null;
  background: string;
  foreground: string;
  speed: number;
  direction: "auto" | "ltr" | "rtl";
  priority: number;
  status: "draft" | "published" | "archived";
  starts_at: string | null;
  ends_at: string | null;
  updated_at: string;
  published_at: string | null;
};

export type CommerceMediaAsset = {
  id: string;
  storage_bucket: string;
  storage_path: string;
  public_url: string;
  original_filename: string;
  mime_type: string;
  byte_size: number;
  width: number | null;
  height: number | null;
  kind: z.infer<typeof mediaKindSchema>;
  alt_ar: string;
  alt_en: string;
  created_at: string;
};

async function audit(
  actorId: string,
  action: string,
  objectType: string,
  objectId: string,
  metadata: Record<string, unknown> = {},
) {
  await adminInsert("commerce_audit_log", {
    actor_type: "admin",
    actor_id: actorId,
    action,
    object_type: objectType,
    object_id: objectId,
    request_id: randomUUID(),
    metadata,
  });
}

export const getCommerceStudioSnapshot = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const [products, categories, brands, visualSlots, announcements, media] = await Promise.all([
      adminSelect<CommerceAdminProduct>("commerce_products", {
        select:
          "id,sku,slug,title_ar,title_en,description_ar,description_en,brand_id,brand_name,category_id,price,compare_at_price,currency_code,primary_image_url,gallery_urls,badge,stock_quantity,free_shipping,fast_delivery,is_featured,is_best_seller,is_new_arrival,is_trending,is_recommended,merchandising_rank,status,is_active,updated_at",
        order: "updated_at.desc,id.desc",
        limit: "250",
      }),
      adminSelect<CommerceCategoryOption>("commerce_categories", {
        select: "id,slug,name_ar,name_en,is_active",
        order: "display_order.asc,id.asc",
        limit: "250",
      }),
      adminSelect<CommerceBrandOption>("commerce_brands", {
        select: "id,slug,name,name_ar,name_en,is_active",
        order: "display_order.asc,id.asc",
        limit: "250",
      }),
      adminSelect<CommerceVisualSlot>("store_visual_slots", {
        select:
          "slot_key,label_ar,label_en,slot_type,draft_value,published_value,updated_at,published_at",
        order: "slot_key.asc",
        limit: "100",
      }),
      adminSelect<CommerceAnnouncement>("store_announcements", {
        select:
          "id,text_ar,text_en,link_url,background,foreground,speed,direction,priority,status,starts_at,ends_at,updated_at,published_at",
        order: "priority.desc,updated_at.desc",
        limit: "100",
      }),
      adminSelect<CommerceMediaAsset>("store_media_assets", {
        select:
          "id,storage_bucket,storage_path,public_url,original_filename,mime_type,byte_size,width,height,kind,alt_ar,alt_en,created_at",
        status: "neq.archived",
        order: "created_at.desc",
        limit: "120",
      }),
    ]);

    return { products, categories, brands, visualSlots, announcements, media };
  });

export const saveCommerceProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(productInputSchema)
  .handler(async ({ data, context }) => {
    const [categoryRows, brandRows] = await Promise.all([
      data.categoryId
        ? adminSelect<CommerceCategoryOption>("commerce_categories", {
            select: "id,slug,name_ar,name_en,is_active",
            id: `eq.${data.categoryId}`,
            limit: "1",
          })
        : Promise.resolve([]),
      data.brandId
        ? adminSelect<CommerceBrandOption>("commerce_brands", {
            select: "id,slug,name,name_ar,name_en,is_active",
            id: `eq.${data.brandId}`,
            limit: "1",
          })
        : Promise.resolve([]),
    ]);

    const category = categoryRows[0] ?? null;
    const brand = brandRows[0] ?? null;
    if (data.categoryId && !category) throw new Error("Selected category no longer exists.");
    if (data.brandId && !brand) throw new Error("Selected brand no longer exists.");
    if (data.status === "active" && category && !category.is_active) {
      throw new Error("Activate the selected category before publishing this product.");
    }
    if (data.status === "active" && brand && !brand.is_active) {
      throw new Error("Activate the selected brand before publishing this product.");
    }

    const galleryUrls = data.galleryUrls.filter((url) => url !== data.primaryImageUrl);
    const row = {
      sku: data.sku || null,
      slug: data.slug,
      title_ar: data.titleAr,
      title_en: data.titleEn,
      description_ar: data.descriptionAr || null,
      description_en: data.descriptionEn || null,
      brand_id: brand ? Number(brand.id) : null,
      brand_name: brand?.name || data.brandName || null,
      category_id: category ? Number(category.id) : null,
      price: data.price,
      compare_at_price: data.compareAtPrice ?? null,
      currency_code: data.currencyCode,
      primary_image_url: data.primaryImageUrl,
      gallery_urls: galleryUrls,
      badge: data.badge ?? null,
      stock_quantity: data.stockQuantity,
      free_shipping: data.freeShipping,
      fast_delivery: data.fastDelivery,
      is_featured: data.featured,
      is_best_seller: data.bestSeller,
      is_new_arrival: data.newArrival,
      is_trending: data.trending,
      is_recommended: data.recommended,
      merchandising_rank: data.merchandisingRank,
      status: data.status,
      is_active: data.status === "active",
    };

    const product = data.id
      ? await adminUpdate<CommerceAdminProduct>("commerce_products", data.id, row)
      : await adminInsert<CommerceAdminProduct>("commerce_products", row);

    await audit(
      context.userId,
      data.id ? "product.updated" : "product.created",
      "commerce_product",
      String(product.id),
      {
        status: product.status,
        slug: product.slug,
        categoryId: product.category_id,
        brandId: product.brand_id,
        galleryCount: product.gallery_urls.length,
      },
    );
    return product;
  });

export const generateCommerceProductCopy = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(productWriterInputSchema)
  .handler(async ({ data, context }) => {
    const ai = await import("@/lib/ai/openai-product-writer.server");
    const generated = await ai.generateProductCopy({
      titleAr: data.titleAr,
      titleEn: data.titleEn,
      brandName: data.brandName,
      sku: data.sku,
      price: data.price,
      currencyCode: data.currencyCode,
      existingDescriptionAr: data.descriptionAr,
      existingDescriptionEn: data.descriptionEn,
    });

    await audit(
      context.userId,
      "product.ai_copy_generated",
      "commerce_product",
      data.productId ?? "draft",
      { model: generated.model },
    );
    return generated;
  });

export const saveVisualSlotDraft = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(visualDraftSchema)
  .handler(async ({ data, context }) => {
    const slot = await updateVisualSlotByKey<CommerceVisualSlot>(data.slotKey, {
      draft_value: data.value,
      updated_by: context.userId,
    });
    await audit(context.userId, "visual.draft_saved", "store_visual_slot", data.slotKey);
    return slot;
  });

export const publishVisualSlot = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ slotKey: z.string().trim().min(1).max(160) }))
  .handler(async ({ data, context }) => {
    const rows = await adminSelect<CommerceVisualSlot>("store_visual_slots", {
      select:
        "slot_key,label_ar,label_en,slot_type,draft_value,published_value,updated_at,published_at",
      slot_key: `eq.${data.slotKey}`,
      limit: "1",
    });
    const current = rows[0];
    if (!current) throw new Error("Visual slot not found.");

    const slot = await updateVisualSlotByKey<CommerceVisualSlot>(data.slotKey, {
      published_value: current.draft_value,
      published_by: context.userId,
      published_at: new Date().toISOString(),
    });
    await audit(context.userId, "visual.published", "store_visual_slot", data.slotKey);
    return slot;
  });

export const saveStoreAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(announcementInputSchema)
  .handler(async ({ data, context }) => {
    const row = {
      text_ar: data.textAr,
      text_en: data.textEn,
      link_url: data.linkUrl || null,
      background: data.background,
      foreground: data.foreground,
      speed: data.speed,
      direction: data.direction,
      priority: data.priority,
      starts_at: data.startsAt ?? null,
      ends_at: data.endsAt ?? null,
      updated_by: context.userId,
      ...(data.id ? {} : { status: "draft" }),
    };

    const announcement = data.id
      ? await adminUpdate<CommerceAnnouncement>("store_announcements", data.id, row)
      : await adminInsert<CommerceAnnouncement>("store_announcements", row);

    await audit(
      context.userId,
      data.id ? "announcement.updated" : "announcement.created",
      "store_announcement",
      announcement.id,
      { status: announcement.status },
    );
    return announcement;
  });

export const publishStoreAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const announcement = await adminUpdate<CommerceAnnouncement>("store_announcements", data.id, {
      status: "published",
      published_by: context.userId,
      published_at: new Date().toISOString(),
      updated_by: context.userId,
    });
    await audit(context.userId, "announcement.published", "store_announcement", data.id);
    return announcement;
  });

export const createMediaUploadTicket = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      kind: mediaKindSchema,
      mimeType: z.enum(["image/webp", "image/png", "image/jpeg", "image/avif"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const ticket = await createStoreMediaUploadTicket(data);
    await audit(context.userId, "media.upload_ticket_created", "store_media", ticket.path, {
      kind: data.kind,
      mimeType: data.mimeType,
    });
    return ticket;
  });

export const finalizeMediaUpload = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(finalizeMediaSchema)
  .handler(async ({ data, context }) => {
    const asset = await adminInsert<CommerceMediaAsset>("store_media_assets", {
      storage_bucket: data.bucket,
      storage_path: data.path,
      public_url: data.publicUrl,
      original_filename: data.originalFilename,
      mime_type: data.mimeType,
      byte_size: data.byteSize,
      width: data.width ?? null,
      height: data.height ?? null,
      kind: data.kind,
      alt_ar: data.altAr,
      alt_en: data.altEn,
      created_by: context.userId,
      status: "ready",
    });
    await audit(context.userId, "media.finalized", "store_media", asset.id, {
      path: asset.storage_path,
      kind: asset.kind,
      bytes: asset.byte_size,
    });
    return asset;
  });
