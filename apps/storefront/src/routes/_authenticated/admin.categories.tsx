import { createFileRoute } from "@tanstack/react-router";
import { FolderTree, Plus, RefreshCw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  getCommerceTaxonomySnapshot,
  saveCommerceCategory,
  type CommerceAdminCategory,
} from "@/lib/api/commerce-taxonomy.functions";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  head: () => ({ meta: [{ title: "GT COMMERCE OS — Categories — GARHY TECH" }] }),
  component: CategoriesManagerPage,
});

type CategoryForm = {
  id?: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  imageUrl: string;
  parentId: string;
  displayOrder: string;
  isActive: boolean;
};

const EMPTY_FORM: CategoryForm = {
  slug: "",
  nameAr: "",
  nameEn: "",
  descriptionAr: "",
  descriptionEn: "",
  imageUrl: "",
  parentId: "",
  displayOrder: "0",
  isActive: true,
};

const inputClass =
  "h-11 w-full rounded-xl border border-hairline bg-background px-3 text-sm text-foreground outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/15";
const textareaClass = `${inputClass} min-h-24 resize-y py-3`;

function formFromCategory(category: CommerceAdminCategory): CategoryForm {
  return {
    id: String(category.id),
    slug: category.slug,
    nameAr: category.name_ar,
    nameEn: category.name_en,
    descriptionAr: category.description_ar ?? "",
    descriptionEn: category.description_en ?? "",
    imageUrl: category.image_url ?? "",
    parentId: category.parent_id === null ? "" : String(category.parent_id),
    displayOrder: String(category.display_order),
    isActive: category.is_active,
  };
}

function CategoriesManagerPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [categories, setCategories] = useState<CommerceAdminCategory[]>([]);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      const snapshot = await getCommerceTaxonomySnapshot();
      setCategories(snapshot.categories);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load categories");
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
      const saved = await saveCommerceCategory({
        data: {
          id: form.id,
          slug: form.slug,
          nameAr: form.nameAr,
          nameEn: form.nameEn,
          descriptionAr: form.descriptionAr || null,
          descriptionEn: form.descriptionEn || null,
          imageUrl: form.imageUrl,
          parentId: form.parentId || null,
          displayOrder: Number(form.displayOrder || 0),
          isActive: form.isActive,
        },
      });
      setForm(formFromCategory(saved));
      toast.success(arabic ? "تم حفظ الفئة" : "Category saved");
      await refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر الحفظ" : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6" dir={arabic ? "rtl" : "ltr"}>
      <PageHeader eyebrow="GT COMMERCE OS" title={arabic ? "إدارة الفئات" : "Category Manager"} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-3xl border border-hairline bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-black">{arabic ? "الفئات الأصلية" : "Native categories"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {arabic
                  ? "المصدر المباشر لكتالوج GARHY. لا توجد إدارة WooCommerce في هذا المسار."
                  : "Direct GARHY catalog authority. WooCommerce is not used by this admin path."}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            </Button>
          </div>

          {error ? <p className="rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{error}</p> : null}

          <div className="grid gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setForm(formFromCategory(category))}
                className="flex w-full items-center justify-between gap-4 rounded-2xl border border-hairline p-4 text-start transition hover:border-brand/30 hover:bg-muted/40"
              >
                <span className="min-w-0">
                  <span className="block truncate font-bold">
                    {arabic ? category.name_ar : category.name_en}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    /{category.slug} · ID {category.id}
                  </span>
                </span>
                <span className={category.is_active ? "text-xs font-bold text-foreground" : "text-xs text-muted-foreground"}>
                  {category.is_active ? (arabic ? "نشطة" : "Active") : arabic ? "متوقفة" : "Inactive"}
                </span>
              </button>
            ))}
            {!loading && categories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-hairline p-8 text-center text-sm text-muted-foreground">
                <FolderTree className="mx-auto mb-3 h-6 w-6" />
                {arabic ? "لا توجد فئات بعد." : "No categories yet."}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="rounded-3xl border border-hairline bg-card p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-black">{form.id ? (arabic ? "تعديل الفئة" : "Edit category") : arabic ? "فئة جديدة" : "New category"}</h2>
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
              {arabic ? "الفئة الأب" : "Parent category"}
              <select className={inputClass} value={form.parentId} onChange={(event) => setForm((v) => ({ ...v, parentId: event.target.value }))}>
                <option value="">{arabic ? "بدون" : "None"}</option>
                {categories.filter((item) => String(item.id) !== form.id).map((item) => (
                  <option key={item.id} value={item.id}>{arabic ? item.name_ar : item.name_en}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
              {arabic ? "رابط الصورة HTTPS" : "HTTPS image URL"}
              <input className={inputClass} dir="ltr" value={form.imageUrl} onChange={(event) => setForm((v) => ({ ...v, imageUrl: event.target.value }))} />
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
              {saving ? (arabic ? "جارٍ الحفظ..." : "Saving...") : arabic ? "حفظ الفئة" : "Save category"}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
