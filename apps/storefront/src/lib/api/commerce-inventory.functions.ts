import { randomUUID } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireAdmin } from "@/integrations/supabase/admin-guard";
import {
  adminDelete,
  adminInsert,
  adminRpc,
  adminSelect,
  adminUpdate,
} from "@/integrations/supabase/admin.server";

const entityIdSchema = z
  .string()
  .regex(/^\d+$/)
  .refine((value) => Number.isSafeInteger(Number(value)) && Number(value) > 0, "Invalid id");

const inventoryReasonSchema = z.enum([
  "adjustment",
  "restock",
  "sale",
  "return",
  "cancellation",
  "damage",
  "correction",
  "import",
]);

const variantInputSchema = z.object({
  id: entityIdSchema.optional(),
  productId: entityIdSchema,
  sku: z.string().trim().max(120).nullable().optional(),
  titleAr: z.string().trim().max(240).default(""),
  titleEn: z.string().trim().max(240).default(""),
  optionValues: z.record(z.string(), z.string().trim().max(240)).default({}),
  priceDelta: z.number().finite().min(-100_000_000).max(100_000_000).default(0),
  isActive: z.boolean().default(true),
});

const inventoryAdjustmentSchema = z.object({
  productId: entityIdSchema,
  variantId: entityIdSchema.nullable().optional(),
  delta: z.number().int().min(-1_000_000_000).max(1_000_000_000).refine((value) => value !== 0),
  reason: inventoryReasonSchema,
  note: z.string().trim().max(1000).nullable().optional(),
});

const bulkProductSchema = z.object({
  productIds: z.array(entityIdSchema).min(1).max(100),
  action: z.enum(["activate", "draft", "archive", "feature", "unfeature"]),
});

export type CommerceInventoryProduct = {
  id: number | string;
  sku: string | null;
  title_ar: string;
  title_en: string;
  stock_quantity: number;
  status: "draft" | "active" | "archived";
  is_featured: boolean;
};

export type CommerceProductVariant = {
  id: number | string;
  product_id: number | string;
  sku: string | null;
  title_ar: string;
  title_en: string;
  option_values: Record<string, string>;
  price_delta: number | string;
  stock_quantity: number;
  is_active: boolean;
  updated_at: string;
};

export type CommerceInventoryMovement = {
  id: number | string;
  product_id: number | string;
  variant_id: number | string | null;
  delta: number;
  quantity_before: number;
  quantity_after: number;
  reason: z.infer<typeof inventoryReasonSchema>;
  note: string | null;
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

export const getInventoryControlSnapshot = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const [products, variants, movements] = await Promise.all([
      adminSelect<CommerceInventoryProduct>("commerce_products", {
        select: "id,sku,title_ar,title_en,stock_quantity,status,is_featured",
        status: "neq.archived",
        order: "updated_at.desc,id.desc",
        limit: "500",
      }),
      adminSelect<CommerceProductVariant>("commerce_product_variants", {
        select: "id,product_id,sku,title_ar,title_en,option_values,price_delta,stock_quantity,is_active,updated_at",
        order: "updated_at.desc,id.desc",
        limit: "1000",
      }),
      adminSelect<CommerceInventoryMovement>("commerce_inventory_ledger", {
        select: "id,product_id,variant_id,delta,quantity_before,quantity_after,reason,note,created_at",
        order: "created_at.desc,id.desc",
        limit: "100",
      }),
    ]);
    return { products, variants, movements };
  });

export const saveProductVariant = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(variantInputSchema)
  .handler(async ({ data, context }) => {
    const products = await adminSelect<CommerceInventoryProduct>("commerce_products", {
      select: "id,sku,title_ar,title_en,stock_quantity,status,is_featured",
      id: `eq.${data.productId}`,
      limit: "1",
    });
    if (!products[0]) throw new Error("Product not found.");

    const row = {
      product_id: Number(data.productId),
      sku: data.sku || null,
      title_ar: data.titleAr,
      title_en: data.titleEn,
      option_values: data.optionValues,
      price_delta: data.priceDelta,
      is_active: data.isActive,
    };

    const saved = data.id
      ? await adminUpdate<CommerceProductVariant>("commerce_product_variants", data.id, row)
      : await adminInsert<CommerceProductVariant>("commerce_product_variants", row);

    await audit(context.userId, data.id ? "variant.updated" : "variant.created", "product_variant", String(saved.id), {
      productId: data.productId,
      sku: saved.sku,
      optionValues: saved.option_values,
      isActive: saved.is_active,
    });
    return saved;
  });

export const deleteProductVariant = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: entityIdSchema }))
  .handler(async ({ data, context }) => {
    const rows = await adminSelect<CommerceProductVariant>("commerce_product_variants", {
      select: "id,product_id,sku,title_ar,title_en,option_values,price_delta,stock_quantity,is_active,updated_at",
      id: `eq.${data.id}`,
      limit: "1",
    });
    const variant = rows[0];
    if (!variant) throw new Error("Variant not found.");
    if (variant.stock_quantity !== 0) {
      throw new Error("Set variant stock to zero before deleting it. Archive it instead when history must be preserved.");
    }
    await adminDelete("commerce_product_variants", data.id);
    await audit(context.userId, "variant.deleted", "product_variant", data.id, {
      productId: String(variant.product_id),
      sku: variant.sku,
    });
    return { ok: true };
  });

export const adjustCommerceInventory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(inventoryAdjustmentSchema)
  .handler(async ({ data, context }) => {
    const result = await adminRpc<Array<{
      product_id: number | string;
      variant_id: number | string | null;
      quantity_before: number;
      quantity_after: number;
    }>>("commerce_adjust_inventory", {
      p_product_id: Number(data.productId),
      p_delta: data.delta,
      p_reason: data.reason,
      p_actor_id: context.userId,
      p_variant_id: data.variantId ? Number(data.variantId) : null,
      p_note: data.note || null,
      p_metadata: { source: "admin-control-center" },
    });
    const movement = result[0];
    if (!movement) throw new Error("Inventory adjustment returned no result.");
    await audit(context.userId, "inventory.adjusted", "product", data.productId, {
      variantId: data.variantId || null,
      delta: data.delta,
      reason: data.reason,
      before: movement.quantity_before,
      after: movement.quantity_after,
    });
    return movement;
  });

export const bulkUpdateCommerceProducts = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(bulkProductSchema)
  .handler(async ({ data, context }) => {
    const ids = [...new Set(data.productIds)];
    let changed = 0;
    for (const id of ids) {
      const patch =
        data.action === "activate"
          ? { status: "active", is_active: true }
          : data.action === "draft"
            ? { status: "draft", is_active: false }
            : data.action === "archive"
              ? { status: "archived", is_active: false }
              : data.action === "feature"
                ? { is_featured: true }
                : { is_featured: false };
      await adminUpdate("commerce_products", id, patch);
      changed += 1;
    }
    await audit(context.userId, `products.bulk.${data.action}`, "product_batch", randomUUID(), {
      productIds: ids,
      count: changed,
    });
    return { changed };
  });
