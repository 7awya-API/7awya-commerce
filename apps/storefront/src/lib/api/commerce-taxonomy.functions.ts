import { randomUUID } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireAdmin } from "@/integrations/supabase/admin-guard";
import { adminInsert, adminSelect, adminUpdate } from "@/integrations/supabase/admin.server";

function isHttpsOrBlank(value: string): boolean {
  if (!value) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const httpsUrlSchema = z.string().trim().max(2048).refine(isHttpsOrBlank, "HTTPS URL required");
const idSchema = z.string().regex(/^\d+$/);
const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const categoryInputSchema = z.object({
  id: idSchema.optional(),
  slug: slugSchema,
  nameAr: z.string().trim().min(1).max(240),
  nameEn: z.string().trim().min(1).max(240),
  descriptionAr: z.string().trim().max(8_000).nullable().optional(),
  descriptionEn: z.string().trim().max(8_000).nullable().optional(),
  imageUrl: httpsUrlSchema.default(""),
  parentId: idSchema.nullable().optional(),
  displayOrder: z.number().int().min(-100_000).max(100_000).default(0),
  isActive: z.boolean().default(true),
});

const brandInputSchema = z.object({
  id: idSchema.optional(),
  slug: slugSchema,
  nameAr: z.string().trim().min(1).max(240),
  nameEn: z.string().trim().min(1).max(240),
  descriptionAr: z.string().trim().max(8_000).nullable().optional(),
  descriptionEn: z.string().trim().max(8_000).nullable().optional(),
  logoUrl: httpsUrlSchema.default(""),
  displayOrder: z.number().int().min(-100_000).max(100_000).default(0),
  isActive: z.boolean().default(true),
});

export type CommerceAdminCategory = {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  image_url: string | null;
  parent_id: number | null;
  display_order: number;
  is_active: boolean;
  updated_at: string;
};

export type CommerceAdminBrand = {
  id: number;
  slug: string;
  name: string;
  name_ar: string | null;
  name_en: string | null;
  description_ar: string | null;
  description_en: string | null;
  logo_url: string | null;
  display_order: number;
  is_active: boolean;
  updated_at: string;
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

export const getCommerceTaxonomySnapshot = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const [categories, brands] = await Promise.all([
      adminSelect<CommerceAdminCategory>("commerce_categories", {
        select:
          "id,slug,name_ar,name_en,description_ar,description_en,image_url,parent_id,display_order,is_active,updated_at",
        order: "display_order.asc,id.asc",
        limit: "500",
      }),
      adminSelect<CommerceAdminBrand>("commerce_brands", {
        select:
          "id,slug,name,name_ar,name_en,description_ar,description_en,logo_url,display_order,is_active,updated_at",
        order: "display_order.asc,id.asc",
        limit: "500",
      }),
    ]);

    return { categories, brands };
  });

export const saveCommerceCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(categoryInputSchema)
  .handler(async ({ data, context }) => {
    if (data.id && data.parentId === data.id) {
      throw new Error("A category cannot be its own parent.");
    }

    const row = {
      slug: data.slug,
      name_ar: data.nameAr,
      name_en: data.nameEn,
      description_ar: data.descriptionAr || null,
      description_en: data.descriptionEn || null,
      image_url: data.imageUrl || null,
      parent_id: data.parentId ? Number(data.parentId) : null,
      display_order: data.displayOrder,
      is_active: data.isActive,
    };

    const category = data.id
      ? await adminUpdate<CommerceAdminCategory>("commerce_categories", data.id, row)
      : await adminInsert<CommerceAdminCategory>("commerce_categories", row);

    await audit(
      context.userId,
      data.id ? "category.updated" : "category.created",
      "commerce_category",
      String(category.id),
      { slug: category.slug, is_active: category.is_active },
    );

    return category;
  });

export const saveCommerceBrand = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(brandInputSchema)
  .handler(async ({ data, context }) => {
    const row = {
      slug: data.slug,
      name: data.nameEn,
      name_ar: data.nameAr,
      name_en: data.nameEn,
      description_ar: data.descriptionAr || null,
      description_en: data.descriptionEn || null,
      logo_url: data.logoUrl || null,
      display_order: data.displayOrder,
      is_active: data.isActive,
    };

    const brand = data.id
      ? await adminUpdate<CommerceAdminBrand>("commerce_brands", data.id, row)
      : await adminInsert<CommerceAdminBrand>("commerce_brands", row);

    await audit(
      context.userId,
      data.id ? "brand.updated" : "brand.created",
      "commerce_brand",
      String(brand.id),
      { slug: brand.slug, is_active: brand.is_active },
    );

    return brand;
  });
