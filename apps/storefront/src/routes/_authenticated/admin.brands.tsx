import { createFileRoute } from "@tanstack/react-router";
import { Plus, RefreshCw, Save, Tags } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  getCommerceTaxonomySnapshot,
  saveCommerceBrand,
  type CommerceAdminBrand,
} from "@/lib/api/commerce-taxonomy.functions";

export const Route = createFileRoute("/_authenticated/admin/brands")({
  head: () => ({ meta: [{ title: "GT COMMERCE OS — Brands — GARHY TECH" }] }),
  component: BrandsManagerPage,
});

type BrandForm = {
  id?: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  logoUrl: string;
  displayOrder: string;
  isActive: boolean;
};

const EMPTY_FORM: BrandForm = {
  slug: "",
  nameAr: "",
  nameEn: "",
  descriptionAr: "",
  descriptionEn: "",
  logoUrl: "",
  displayOrder: "0",
  isActive: true,
};

const inputClass =
  "h-11 w-full rounded-xl border border-hairline bg-background px-3 text-sm text-foreground outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/15";
const textareaClass = `${inputClass} min-h-24 resize-y py-3`;

function formFromBrand(brand: CommerceAdminBrand): BrandForm {
  return {
    id: String(brand.id),
    slug: brand.slug,
    nameAr: brand.name_ar ?? brand.name,
    nameEn: brand.name_en ?? brand.name,
    descriptionAr: brand.description_ar ?? "",
    descriptionEn: brand.description_en ?? "",
    logoUrl: brand.logo_url ?? "",
    displayOrder: String(brand.display_order),
    isActive: brand.is_active,
  };
}

function BrandsManagerPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [brands, setBrands] = useState<CommerceAdminBrand[]>([]);
  const [form, setForm] = useState<BrandForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      const snapshot = await getCommerceTaxonomySnapshot();
      setBrands(snapshot.brands);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load brands");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveCommerceBrand({
        data: {
          id: form.id,
          slug: form.slug,
          nameAr: form.nameAr,
          nameEn: form.nameEn,
          descriptionAr: form.descriptionAr || null,
          descriptionEn: form.descriptionEn || null,
          logoUrl: form.logoUrl,
          displayOrder: Number(form.displayOrder || 0),
          isActive: form.isActive,
        },
      });
      setForm(formFromBrand(saved));
      toast.success(arabic ? "تم حفظ العلامة التجارية" : "Brand saved");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر الحفظ" : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6" dir={arabic ? "rtl" : "ltr"}>
      <PageHeader eyebrow="GT COMMERCE OS" title={arabic ? "إدارة العلامات التجارية" : "Brand Manager"} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-3xl border border-hairline bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-black">{arabic ? "العلامات الأصلية" : "Native brands"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {arabic
                  ? "إدارة مباشرة لعلامات GARHY Native Commerce دون الاعتماد على WooCommerce."
                  : "Direct GARHY Native Commerce brand management without WooCommerce dependency."}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            </Button>
          </div>

          {error ? <p className="rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{error}</p> : null}

          <div className="grid gap-2">
            {brands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => setForm(formFromBrand(brand))}
                className="flex w-full items-center justify-between gap-4 rounded-2xl border border-hairline p-4 text-start transition hover:border-brand/30 hover:bg-muted/40"
              >
                <span className="min-w-0">
                  <span className="block truncate font-bold">
                    {arabic ? brand.name_ar ?? brand.name : brand.name_en ?? brand.name}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    /{brand.slug} · ID {brand.id}
                  </span>
                </span>
                <span className={brand.is_active ? "text-xs font-bold text-foreground" : "text-xs text-muted-foreground"}>
                  {brand.is_active ? (arabic ? "نشطة" : "Active") : arabic ? "متوقفة" : "Inactive"}
                </span>
              </button>
            ))}
            {!loading && brands.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-hairline p-8 text-center text-sm text-muted-foreground">
                <Tags className="mx-auto mb-3 h-6 w-6" />
                {arabic ? "لا توجد علامات تجارية بعد." : "No brands yet."}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="rounded-3xl border border-hairline bg-card p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-black">{form.id ? (arabic ? "تعديل العلامة" : "Edit brand") : arabic ? "علامة جديدة" : "New brand"}</h2>
            <Button variant="ghost" size="sm" onClick={() => setForm(EMPTY_FORM)}>
              <Plus className="h-4 w-4" />
              {arabic ? "جديد" : "New"}
            </Button>
          </div>

          <div className="grid gap-4">
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "الاسم العربي" : "Arabic name"}
              <input className={inputClass} value={form.nameAr} onChange={(event) => setForm((v) => ({ ...v, nameAr: event.target.value }))} />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "الاسم الإنجليزي" : "English name"}
              <input className={inputClass} value={form.nameEn} onChange={(event) => setForm((v) => ({ ...v, nameEn: event.target.value }))} />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              Slug
              <input className={inputClass} dir="ltr" value={form.slug} onChange={(event) => setForm((v) => ({ ...v, slug: event.target.value.toLowerCase() }))} />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "رابط الشعار HTTPS" : "HTTPS logo URL"}
              <input className={inputClass} dir="ltr" value={form.logoUrl} onChange={(event) => setForm((v) => ({ ...v, logoUrl: event.target.value }))} />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "الوصف العربي" : "Arabic description"}
              <textarea className={textareaClass} value={form.descriptionAr} onChange={(event) => setForm((v) => ({ ...v, descriptionAr: event.target.value }))} />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "الوصف الإنجليزي" : "English description"}
              <textarea className={textareaClass} value={form.descriptionEn} onChange={(event) => setForm((v) => ({ ...v, descriptionEn: event.target.value }))} />
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "ترتيب العرض" : "Display order"}
              <input className={inputClass} type="number" value={form.displayOrder} onChange={(event) => setForm((v) => ({ ...v, displayOrder: event.target.value }))} />
            </label>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm((v) => ({ ...v, isActive: event.target.checked }))} />
              {arabic ? "نشطة" : "Active"}
            </label>
            <Button onClick={() => void save()} disabled={saving || !form.slug || !form.nameAr || !form.nameEn}>
              <Save className="h-4 w-4" />
              {saving ? (arabic ? "جارٍ الحفظ..." : "Saving...") : arabic ? "حفظ العلامة" : "Save brand"}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
