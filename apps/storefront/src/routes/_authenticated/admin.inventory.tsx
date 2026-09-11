import { createFileRoute } from "@tanstack/react-router";
import { Archive, Boxes, Check, PackagePlus, RefreshCw, Save, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  adjustCommerceInventory,
  bulkUpdateCommerceProducts,
  deleteProductVariant,
  getInventoryControlSnapshot,
  saveProductVariant,
  type CommerceInventoryMovement,
  type CommerceInventoryProduct,
  type CommerceProductVariant,
} from "@/lib/api/commerce-inventory.functions";

export const Route = createFileRoute("/_authenticated/admin/inventory")({
  head: () => ({ meta: [{ title: "GT COMMERCE OS — Inventory — GARHY TECH" }] }),
  component: InventoryControlPage,
});

const inputClass =
  "h-11 w-full rounded-xl border border-hairline bg-background px-3 text-sm text-foreground outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/15";

const EMPTY_VARIANT = {
  id: "",
  sku: "",
  titleAr: "",
  titleEn: "",
  options: "",
  priceDelta: "0",
  isActive: true,
};

function InventoryControlPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [products, setProducts] = useState<CommerceInventoryProduct[]>([]);
  const [variants, setVariants] = useState<CommerceProductVariant[]>([]);
  const [movements, setMovements] = useState<CommerceInventoryMovement[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [variant, setVariant] = useState({ ...EMPTY_VARIANT });
  const [delta, setDelta] = useState("1");
  const [reason, setReason] = useState<"adjustment" | "restock" | "sale" | "return" | "cancellation" | "damage" | "correction" | "import">("restock");
  const [note, setNote] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const snapshot = await getInventoryControlSnapshot();
      setProducts(snapshot.products);
      setVariants(snapshot.variants);
      setMovements(snapshot.movements);
      setSelectedProductId((current) => current || String(snapshot.products[0]?.id || ""));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر تحميل المخزون" : "Unable to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const selectedProduct = useMemo(
    () => products.find((item) => String(item.id) === selectedProductId) ?? null,
    [products, selectedProductId],
  );
  const productVariants = useMemo(
    () => variants.filter((item) => String(item.product_id) === selectedProductId),
    [variants, selectedProductId],
  );
  const productMovements = useMemo(
    () => movements.filter((item) => String(item.product_id) === selectedProductId),
    [movements, selectedProductId],
  );

  const editVariant = (item: CommerceProductVariant) => {
    setVariant({
      id: String(item.id),
      sku: item.sku || "",
      titleAr: item.title_ar,
      titleEn: item.title_en,
      options: Object.entries(item.option_values || {}).map(([key, value]) => `${key}=${value}`).join(", "),
      priceDelta: String(item.price_delta),
      isActive: item.is_active,
    });
    setSelectedVariantId(String(item.id));
  };

  const parseOptions = () => {
    const output: Record<string, string> = {};
    for (const part of variant.options.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const separator = trimmed.indexOf("=");
      if (separator <= 0 || separator === trimmed.length - 1) {
        throw new Error(arabic ? "اكتب الخيارات بصيغة اللون=أسود, المقاس=XL" : "Use option format Color=Black, Size=XL");
      }
      const key = trimmed.slice(0, separator).trim();
      const value = trimmed.slice(separator + 1).trim();
      output[key] = value;
    }
    return output;
  };

  const saveVariant = async () => {
    if (!selectedProductId) return;
    setBusy(true);
    try {
      await saveProductVariant({
        data: {
          id: variant.id || undefined,
          productId: selectedProductId,
          sku: variant.sku || null,
          titleAr: variant.titleAr,
          titleEn: variant.titleEn,
          optionValues: parseOptions(),
          priceDelta: Number(variant.priceDelta || 0),
          isActive: variant.isActive,
        },
      });
      toast.success(arabic ? "تم حفظ المتغير" : "Variant saved");
      setVariant({ ...EMPTY_VARIANT });
      setSelectedVariantId("");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر حفظ المتغير" : "Unable to save variant");
    } finally {
      setBusy(false);
    }
  };

  const adjustStock = async () => {
    if (!selectedProductId) return;
    const amount = Number(delta);
    if (!Number.isInteger(amount) || amount === 0) {
      toast.error(arabic ? "التعديل يجب أن يكون رقمًا صحيحًا غير صفر" : "Adjustment must be a non-zero integer");
      return;
    }
    setBusy(true);
    try {
      await adjustCommerceInventory({
        data: {
          productId: selectedProductId,
          variantId: selectedVariantId || null,
          delta: amount,
          reason,
          note: note || null,
        },
      });
      toast.success(arabic ? "تم تعديل المخزون وتسجيل الحركة" : "Stock adjusted and ledger entry recorded");
      setNote("");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر تعديل المخزون" : "Inventory adjustment failed");
    } finally {
      setBusy(false);
    }
  };

  const removeVariant = async (id: string) => {
    setBusy(true);
    try {
      await deleteProductVariant({ data: { id } });
      toast.success(arabic ? "تم حذف المتغير" : "Variant deleted");
      setVariant({ ...EMPTY_VARIANT });
      setSelectedVariantId("");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر حذف المتغير" : "Unable to delete variant");
    } finally {
      setBusy(false);
    }
  };

  const bulkAction = async (action: "activate" | "draft" | "archive" | "feature" | "unfeature") => {
    if (!selectedProductIds.length) return;
    setBusy(true);
    try {
      const result = await bulkUpdateCommerceProducts({ data: { productIds: selectedProductIds, action } });
      toast.success(arabic ? `تم تحديث ${result.changed} منتج` : `${result.changed} products updated`);
      setSelectedProductIds([]);
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "فشلت العملية الجماعية" : "Bulk action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6" dir={arabic ? "rtl" : "ltr"}>
      <PageHeader eyebrow="GT COMMERCE OS" title={arabic ? "المخزون والمتغيرات" : "Inventory & Variants"} />
      <div className="-mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          {arabic
            ? "إدارة المخزون الذري، متغيرات المنتج، سجل الحركات والعمليات الجماعية من مركز واحد."
            : "Atomic stock control, product variants, movement ledger and bulk product operations in one workspace."}
        </p>
        <Button variant="outline" onClick={() => void refresh()} disabled={loading || busy} className="min-h-11">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {arabic ? "تحديث" : "Refresh"}
        </Button>
      </div>

      <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Boxes className="h-5 w-5 text-brand" />
          <h2 className="font-display text-lg font-extrabold">{arabic ? "عمليات المنتجات الجماعية" : "Bulk product operations"}</h2>
          <span className="ms-auto text-xs font-bold text-muted-foreground">{selectedProductIds.length} selected</span>
        </div>
        <div className="grid max-h-64 gap-2 overflow-auto md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const id = String(product.id);
            return (
              <label key={id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-hairline bg-background p-3">
                <input
                  type="checkbox"
                  checked={selectedProductIds.includes(id)}
                  onChange={(event) => setSelectedProductIds((current) => event.target.checked ? [...current, id] : current.filter((item) => item !== id))}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-extrabold">{arabic ? product.title_ar : product.title_en}</span>
                  <span className="block text-xs text-muted-foreground">{product.stock_quantity} {arabic ? "قطعة" : "units"} · {product.status}</span>
                </span>
              </label>
            );
          })}
          {!loading && products.length === 0 ? <p className="text-sm text-muted-foreground">{arabic ? "لا توجد منتجات بعد." : "No products yet."}</p> : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={busy || !selectedProductIds.length} onClick={() => void bulkAction("activate")}><Check className="h-4 w-4" />{arabic ? "تفعيل" : "Activate"}</Button>
          <Button variant="outline" disabled={busy || !selectedProductIds.length} onClick={() => void bulkAction("draft")}>{arabic ? "مسودة" : "Draft"}</Button>
          <Button variant="outline" disabled={busy || !selectedProductIds.length} onClick={() => void bulkAction("feature")}><Star className="h-4 w-4" />{arabic ? "تمييز" : "Feature"}</Button>
          <Button variant="outline" disabled={busy || !selectedProductIds.length} onClick={() => void bulkAction("unfeature")}>{arabic ? "إلغاء التمييز" : "Unfeature"}</Button>
          <Button variant="outline" disabled={busy || !selectedProductIds.length} onClick={() => void bulkAction("archive")}><Archive className="h-4 w-4" />{arabic ? "أرشفة" : "Archive"}</Button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft sm:p-5">
          <h2 className="font-display text-lg font-extrabold">{arabic ? "متغيرات المنتج" : "Product variants"}</h2>
          <select className={`${inputClass} mt-4`} value={selectedProductId} onChange={(event) => { setSelectedProductId(event.target.value); setVariant({ ...EMPTY_VARIANT }); setSelectedVariantId(""); }}>
            <option value="">{arabic ? "اختر منتجًا" : "Select product"}</option>
            {products.map((product) => <option key={String(product.id)} value={String(product.id)}>{arabic ? product.title_ar : product.title_en}</option>)}
          </select>

          {selectedProduct ? (
            <div className="mt-3 rounded-2xl border border-hairline bg-background p-3 text-sm">
              <b>{arabic ? selectedProduct.title_ar : selectedProduct.title_en}</b>
              <span className="ms-2 text-muted-foreground">{arabic ? "إجمالي المخزون" : "Total stock"}: {selectedProduct.stock_quantity}</span>
            </div>
          ) : null}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input className={inputClass} placeholder="SKU" value={variant.sku} onChange={(event) => setVariant((current) => ({ ...current, sku: event.target.value }))} />
            <input className={inputClass} placeholder={arabic ? "فرق السعر" : "Price delta"} type="number" step="0.001" value={variant.priceDelta} onChange={(event) => setVariant((current) => ({ ...current, priceDelta: event.target.value }))} />
            <input className={inputClass} placeholder={arabic ? "اسم المتغير عربي" : "Variant title AR"} value={variant.titleAr} onChange={(event) => setVariant((current) => ({ ...current, titleAr: event.target.value }))} />
            <input className={inputClass} placeholder={arabic ? "اسم المتغير إنجليزي" : "Variant title EN"} value={variant.titleEn} onChange={(event) => setVariant((current) => ({ ...current, titleEn: event.target.value }))} />
            <input className={`${inputClass} sm:col-span-2`} placeholder={arabic ? "اللون=أسود, المقاس=XL" : "Color=Black, Size=XL"} value={variant.options} onChange={(event) => setVariant((current) => ({ ...current, options: event.target.value }))} />
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={variant.isActive} onChange={(event) => setVariant((current) => ({ ...current, isActive: event.target.checked }))} />{arabic ? "متغير نشط" : "Active variant"}</label>
          <div className="mt-4 flex gap-2">
            <Button disabled={busy || !selectedProductId} onClick={() => void saveVariant()}><Save className="h-4 w-4" />{arabic ? "حفظ المتغير" : "Save variant"}</Button>
            {variant.id ? <Button variant="outline" disabled={busy} onClick={() => void removeVariant(variant.id)}><Trash2 className="h-4 w-4" />{arabic ? "حذف" : "Delete"}</Button> : null}
          </div>

          <div className="mt-5 grid gap-2">
            {productVariants.map((item) => (
              <button key={String(item.id)} type="button" onClick={() => editVariant(item)} className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-background p-3 text-start hover:border-brand/30">
                <span className="min-w-0"><b className="block truncate text-sm">{arabic ? item.title_ar || item.title_en || item.sku : item.title_en || item.title_ar || item.sku}</b><span className="text-xs text-muted-foreground">{item.sku || "—"} · {Object.entries(item.option_values || {}).map(([key, value]) => `${key}: ${value}`).join(" · ") || "No options"}</span></span>
                <span className="shrink-0 text-sm font-black">{item.stock_quantity}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft sm:p-5">
          <div className="flex items-center gap-2"><PackagePlus className="h-5 w-5 text-brand" /><h2 className="font-display text-lg font-extrabold">{arabic ? "تعديل المخزون" : "Stock adjustment"}</h2></div>
          <p className="mt-2 text-sm text-muted-foreground">{productVariants.length ? (arabic ? "هذا المنتج يعتمد مخزون المتغيرات؛ اختر متغيرًا قبل التسجيل." : "This product is variant-managed; select a variant before adjusting stock.") : (arabic ? "لا توجد متغيرات نشطة؛ سيتم تعديل مخزون المنتج مباشرة." : "No active variants; the product stock will be adjusted directly.")}</p>
          {productVariants.length ? <select className={`${inputClass} mt-4`} value={selectedVariantId} onChange={(event) => setSelectedVariantId(event.target.value)}><option value="">{arabic ? "اختر متغيرًا" : "Select variant"}</option>{productVariants.filter((item) => item.is_active).map((item) => <option key={String(item.id)} value={String(item.id)}>{item.sku || item.title_en || item.title_ar || String(item.id)} — {item.stock_quantity}</option>)}</select> : null}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input className={inputClass} type="number" step="1" value={delta} onChange={(event) => setDelta(event.target.value)} placeholder={arabic ? "التغيير + / -" : "Delta + / -"} />
            <select className={inputClass} value={reason} onChange={(event) => setReason(event.target.value as typeof reason)}>
              <option value="restock">restock</option><option value="adjustment">adjustment</option><option value="sale">sale</option><option value="return">return</option><option value="cancellation">cancellation</option><option value="damage">damage</option><option value="correction">correction</option><option value="import">import</option>
            </select>
            <input className={`${inputClass} sm:col-span-2`} value={note} onChange={(event) => setNote(event.target.value)} placeholder={arabic ? "ملاحظة اختيارية" : "Optional note"} />
          </div>
          <Button className="mt-4" disabled={busy || !selectedProductId || (productVariants.some((item) => item.is_active) && !selectedVariantId)} onClick={() => void adjustStock()}><PackagePlus className="h-4 w-4" />{arabic ? "تسجيل الحركة" : "Record movement"}</Button>

          <h3 className="mt-6 text-sm font-extrabold">{arabic ? "آخر الحركات" : "Recent movements"}</h3>
          <div className="mt-3 grid max-h-[420px] gap-2 overflow-auto">
            {productMovements.map((movement) => (
              <div key={String(movement.id)} className="rounded-2xl border border-hairline bg-background p-3">
                <div className="flex items-center justify-between gap-2"><b className={movement.delta > 0 ? "text-emerald-600" : "text-rose-600"}>{movement.delta > 0 ? "+" : ""}{movement.delta}</b><span className="text-xs text-muted-foreground">{new Date(movement.created_at).toLocaleString(arabic ? "ar-EG" : "en-US")}</span></div>
                <div className="mt-1 text-xs text-muted-foreground">{movement.reason} · {movement.quantity_before} → {movement.quantity_after}{movement.note ? ` · ${movement.note}` : ""}</div>
              </div>
            ))}
            {!productMovements.length ? <p className="text-sm text-muted-foreground">{arabic ? "لا توجد حركات مسجلة لهذا المنتج." : "No recorded movements for this product."}</p> : null}
          </div>
        </section>
      </div>
    </div>
  );
}
