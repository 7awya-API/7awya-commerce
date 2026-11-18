import { createFileRoute } from "@tanstack/react-router";
import { Check, ImageIcon, Package, Plus, RefreshCw, Save, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  generateCommerceProductCopy,
  getCommerceStudioSnapshot,
  saveCommerceProduct,
  type CommerceAdminProduct,
  type CommerceMediaAsset,
} from "@/lib/api/commerce-studio.functions";

export const Route = createFileRoute("/_authenticated/admin/products")({
  head: () => ({ meta: [{ title: "GT COMMERCE OS — Products — SUPER Store" }] }),
  component: ProductManagerPage,
});

type ProductForm = {
  id?: string;
  sku: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  brandName: string;
  price: string;
  compareAtPrice: string;
  currencyCode: string;
  primaryImageUrl: string;
  galleryUrls: string[];
  stockQuantity: string;
  badge: "" | "best-seller" | "trending" | "new" | "limited";
  status: "draft" | "active" | "archived";
  freeShipping: boolean;
  fastDelivery: boolean;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  trending: boolean;
  recommended: boolean;
  merchandisingRank: string;
};

const EMPTY_FORM: ProductForm = {
  sku: "",
  slug: "",
  titleAr: "",
  titleEn: "",
  descriptionAr: "",
  descriptionEn: "",
  brandName: "",
  price: "0",
  compareAtPrice: "",
  currencyCode: "USD",
  primaryImageUrl: "",
  galleryUrls: [],
  stockQuantity: "0",
  badge: "",
  status: "draft",
  freeShipping: false,
  fastDelivery: false,
  featured: false,
  bestSeller: false,
  newArrival: false,
  trending: false,
  recommended: false,
  merchandisingRank: "0",
};

function formFromProduct(product: CommerceAdminProduct): ProductForm {
  return {
    id: String(product.id),
    sku: product.sku ?? "",
    slug: product.slug,
    titleAr: product.title_ar,
    titleEn: product.title_en,
    descriptionAr: product.description_ar ?? "",
    descriptionEn: product.description_en ?? "",
    brandName: product.brand_name ?? "",
    price: String(product.price),
    compareAtPrice: product.compare_at_price === null ? "" : String(product.compare_at_price),
    currencyCode: product.currency_code,
    primaryImageUrl: product.primary_image_url,
    galleryUrls: Array.isArray(product.gallery_urls) ? product.gallery_urls : [],
    stockQuantity: String(product.stock_quantity),
    badge: product.badge ?? "",
    status: product.status,
    freeShipping: product.free_shipping,
    fastDelivery: product.fast_delivery,
    featured: product.is_featured,
    bestSeller: product.is_best_seller,
    newArrival: product.is_new_arrival,
    trending: product.is_trending,
    recommended: product.is_recommended,
    merchandisingRank: String(product.merchandising_rank),
  };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-hairline bg-background px-3 text-sm text-foreground outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/15";
const textareaClass = `${inputClass} min-h-28 resize-y py-3`;

function ProductManagerPage() {
  const { t, lang } = useLanguage();
  const arabic = lang === "ar";
  const [products, setProducts] = useState<CommerceAdminProduct[]>([]);
  const [media, setMedia] = useState<CommerceMediaAsset[]>([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiWriting, setAiWriting] = useState(false);
  const [error, setError] = useState("");

  const copy = {
    title: arabic ? "إدارة المنتجات" : "Product Manager",
    subtitle: arabic
      ? "كتالوج SUPER Store الأصلي — الصور والأسعار والمخزون والمحتوى من مكان واحد"
      : "SUPER Store native catalog — imagery, pricing, stock and content in one place",
  };

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      const snapshot = await getCommerceStudioSnapshot();
      setProducts(snapshot.products);
      setMedia(
        snapshot.media.filter((asset) => asset.kind === "product" || asset.kind === "other"),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return products;
    return products.filter((product) =>
      [
        product.title_ar,
        product.title_en,
        product.slug,
        product.sku ?? "",
        product.brand_name ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [products, query]);

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveCommerceProduct({
        data: {
          id: form.id,
          sku: form.sku || null,
          slug: form.slug,
          titleAr: form.titleAr,
          titleEn: form.titleEn,
          descriptionAr: form.descriptionAr || null,
          descriptionEn: form.descriptionEn || null,
          brandName: form.brandName || null,
          price: Number(form.price || 0),
          compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
          currencyCode: form.currencyCode.toUpperCase(),
          primaryImageUrl: form.primaryImageUrl,
          galleryUrls: form.galleryUrls,
          stockQuantity: Number(form.stockQuantity || 0),
          badge: form.badge || null,
          status: form.status,
          freeShipping: form.freeShipping,
          fastDelivery: form.fastDelivery,
          featured: form.featured,
          bestSeller: form.bestSeller,
          newArrival: form.newArrival,
          trending: form.trending,
          recommended: form.recommended,
          merchandisingRank: Number(form.merchandisingRank || 0),
        },
      });
      setForm(formFromProduct(saved));
      toast.success(arabic ? "تم حفظ المنتج" : "Product saved");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر الحفظ" : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const generateCopy = async () => {
    setAiWriting(true);
    try {
      const generated = await generateCommerceProductCopy({
        data: {
          productId: form.id,
          titleAr: form.titleAr,
          titleEn: form.titleEn,
          brandName: form.brandName,
          sku: form.sku,
          price: Number(form.price || 0),
          currencyCode: form.currencyCode.toUpperCase(),
          descriptionAr: form.descriptionAr,
          descriptionEn: form.descriptionEn,
        },
      });
      setForm((current) => ({
        ...current,
        titleAr: generated.titleAr,
        titleEn: generated.titleEn,
        descriptionAr: generated.descriptionAr,
        descriptionEn: generated.descriptionEn,
      }));
      toast.success(
        arabic
          ? "تم توليد المحتوى داخل المسودة — راجعه ثم احفظ"
          : "AI copy generated in draft — review before saving",
      );
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : arabic
            ? "تعذر توليد محتوى المنتج"
            : "Unable to generate product copy",
      );
    } finally {
      setAiWriting(false);
    }
  };

  const field = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-6" dir={arabic ? "rtl" : "ltr"}>
      <PageHeader eyebrow="GT COMMERCE OS" title={copy.title} />
      <p className="-mt-4 text-sm text-muted-foreground">{copy.subtitle}</p>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(420px,.86fr)]">
        <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft sm:p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={arabic ? "ابحث بالاسم أو SKU أو العلامة" : "Search name, SKU or brand"}
                className={`${inputClass} ps-10`}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => void refresh()}
              disabled={loading}
              className="min-h-11"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {arabic ? "تحديث" : "Refresh"}
            </Button>
            <Button
              onClick={() => setForm({ ...EMPTY_FORM })}
              className="min-h-11 bg-brand text-brand-foreground"
            >
              <Plus className="h-4 w-4" />
              {arabic ? "منتج جديد" : "New product"}
            </Button>
          </div>

          {error ? (
            <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <div className="grid gap-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-2xl bg-muted" />
              ))
            ) : filtered.length ? (
              filtered.map((product) => {
                const selected = form.id === String(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setForm(formFromProduct(product))}
                    className={`flex min-h-[92px] w-full items-center gap-3 rounded-2xl border p-3 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                      selected
                        ? "border-brand/45 bg-brand-soft/45 shadow-sm"
                        : "border-hairline bg-background hover:border-brand/25"
                    }`}
                  >
                    <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-hairline bg-surface">
                      {product.primary_image_url ? (
                        <img
                          src={product.primary_image_url}
                          alt=""
                          className="h-full w-full object-contain p-1.5"
                          loading="lazy"
                        />
                      ) : (
                        <Package className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <p className="line-clamp-1 flex-1 text-sm font-extrabold">
                          {arabic ? product.title_ar : product.title_en}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-black uppercase ${
                            product.status === "active"
                              ? "bg-emerald-500/10 text-emerald-600"
                              : product.status === "archived"
                                ? "bg-muted text-muted-foreground"
                                : "bg-amber-500/10 text-amber-600"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {product.sku || product.slug} · {Number(product.price).toLocaleString()}{" "}
                        {product.currency_code}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                        {arabic ? "المخزون" : "Stock"}: {product.stock_quantity}
                      </p>
                    </div>
                    {selected ? <Check className="h-5 w-5 shrink-0 text-brand" /> : null}
                  </button>
                );
              })
            ) : (
              <div className="grid min-h-52 place-items-center rounded-2xl border border-dashed border-hairline p-6 text-center">
                <div>
                  <Package className="mx-auto h-7 w-7 text-muted-foreground" />
                  <p className="mt-2 text-sm font-bold">
                    {arabic ? "لا توجد منتجات بعد" : "No products yet"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft sm:p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">
                {form.id
                  ? arabic
                    ? "تحرير المنتج"
                    : "Edit product"
                  : arabic
                    ? "إنشاء منتج"
                    : "Create product"}
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold">
                {form.titleAr || form.titleEn || (arabic ? "منتج جديد" : "New product")}
              </h2>
            </div>
            <Button
              onClick={() => void save()}
              disabled={saving}
              className="min-h-11 bg-brand text-brand-foreground"
            >
              <Save className="h-4 w-4" />
              {saving ? (arabic ? "جارٍ الحفظ" : "Saving") : arabic ? "حفظ" : "Save"}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={arabic ? "اسم المنتج بالعربية" : "Arabic title"}>
              <input
                value={form.titleAr}
                onChange={(e) => field("titleAr", e.target.value)}
                className={inputClass}
                dir="rtl"
              />
            </Field>
            <Field label={arabic ? "اسم المنتج بالإنجليزية" : "English title"}>
              <input
                value={form.titleEn}
                onChange={(e) => field("titleEn", e.target.value)}
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label="Slug">
              <input
                value={form.slug}
                onChange={(e) =>
                  field("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))
                }
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label="SKU">
              <input
                value={form.sku}
                onChange={(e) => field("sku", e.target.value)}
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label={arabic ? "السعر" : "Price"}>
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.price}
                onChange={(e) => field("price", e.target.value)}
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label={arabic ? "السعر قبل الخصم" : "Compare at price"}>
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.compareAtPrice}
                onChange={(e) => field("compareAtPrice", e.target.value)}
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label={arabic ? "المخزون" : "Stock"}>
              <input
                type="number"
                min="0"
                value={form.stockQuantity}
                onChange={(e) => field("stockQuantity", e.target.value)}
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label={arabic ? "العملة" : "Currency"}>
              <input
                maxLength={3}
                value={form.currencyCode}
                onChange={(e) => field("currencyCode", e.target.value.toUpperCase())}
                className={inputClass}
                dir="ltr"
              />
            </Field>
            <Field label={arabic ? "الحالة" : "Status"}>
              <select
                value={form.status}
                onChange={(e) => field("status", e.target.value as ProductForm["status"])}
                className={inputClass}
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </Field>
            <Field label={arabic ? "الشارة" : "Badge"}>
              <select
                value={form.badge}
                onChange={(e) => field("badge", e.target.value as ProductForm["badge"])}
                className={inputClass}
              >
                <option value="">—</option>
                <option value="new">New</option>
                <option value="best-seller">Best seller</option>
                <option value="trending">Trending</option>
                <option value="limited">Limited</option>
              </select>
            </Field>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={arabic ? "الوصف العربي" : "Arabic description"}>
              <textarea
                value={form.descriptionAr}
                onChange={(e) => field("descriptionAr", e.target.value)}
                className={textareaClass}
                dir="rtl"
              />
            </Field>
            <Field label={arabic ? "الوصف الإنجليزي" : "English description"}>
              <textarea
                value={form.descriptionEn}
                onChange={(e) => field("descriptionEn", e.target.value)}
                className={textareaClass}
                dir="ltr"
              />
            </Field>
          </div>

          <div className="mt-5 rounded-2xl border border-hairline bg-background p-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-brand" />
              <h3 className="text-sm font-extrabold">{arabic ? "صورة المنتج" : "Product image"}</h3>
            </div>
            <input
              value={form.primaryImageUrl}
              onChange={(e) => field("primaryImageUrl", e.target.value)}
              placeholder="https://..."
              className={`${inputClass} mt-3`}
              dir="ltr"
            />
            {media.length ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {media.slice(0, 18).map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => field("primaryImageUrl", asset.public_url)}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                      form.primaryImageUrl === asset.public_url ? "border-brand" : "border-hairline"
                    }`}
                    title={asset.original_filename}
                  >
                    <img
                      src={asset.public_url}
                      alt=""
                      className="h-full w-full object-contain p-1"
                      loading="lazy"
                    />
                    {form.primaryImageUrl === asset.public_url ? (
                      <span className="absolute end-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-brand text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                {arabic
                  ? "ارفع الصور من GT Commerce Studio ثم اخترها هنا."
                  : "Upload images in GT Commerce Studio, then select them here."}
              </p>
            )}
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["featured", arabic ? "مميز" : "Featured"],
                ["bestSeller", arabic ? "الأكثر مبيعًا" : "Best seller"],
                ["newArrival", arabic ? "وصل حديثًا" : "New arrival"],
                ["trending", arabic ? "رائج" : "Trending"],
                ["recommended", arabic ? "موصى به" : "Recommended"],
                ["freeShipping", arabic ? "شحن مجاني" : "Free shipping"],
                ["fastDelivery", arabic ? "توصيل سريع" : "Fast delivery"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-hairline bg-background px-3 text-sm font-semibold"
              >
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => field(key, e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand)]"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-brand/15 bg-brand-soft/30 p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-extrabold">
                  {arabic ? "AI Product Writer" : "AI Product Writer"}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {arabic
                    ? "ينشئ عنوانًا ووصفًا احترافيًا بالعربية والإنجليزية داخل المسودة فقط. لا يتم الحفظ أو النشر إلا بعد مراجعتك."
                    : "Generates premium Arabic and English titles and descriptions in the draft only. Nothing is saved or published until you review it."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void generateCopy()}
                  disabled={
                    aiWriting ||
                    !(
                      form.titleAr.trim() ||
                      form.titleEn.trim() ||
                      form.sku.trim() ||
                      form.brandName.trim()
                    )
                  }
                  className="mt-3 min-h-10 border-brand/30 bg-background text-brand hover:bg-brand-soft"
                >
                  <Sparkles className={`h-4 w-4 ${aiWriting ? "animate-pulse" : ""}`} />
                  {aiWriting
                    ? arabic
                      ? "جارٍ التوليد..."
                      : "Generating..."
                    : arabic
                      ? "توليد وصف المنتج"
                      : "Generate product copy"}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
