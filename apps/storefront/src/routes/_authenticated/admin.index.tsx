import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  FolderTree,
  ImageIcon,
  Layers3,
  Megaphone,
  Package,
  RefreshCw,
  Sparkles,
  Tags,
} from "lucide-react";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  getCommerceControlCenterSnapshot,
  type CommerceControlActivity,
} from "@/lib/api/commerce-control-center.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "GT Commerce Control Center — GARHY TECH" }] }),
  component: CommerceControlCenter,
});

type Snapshot = Awaited<ReturnType<typeof getCommerceControlCenterSnapshot>>;

function Metric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  detail?: string;
  icon: typeof Package;
}) {
  return (
    <div className="rounded-3xl border border-hairline bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-3xl font-black tracking-tight">{value}</p>
          {detail ? <p className="mt-2 text-xs text-muted-foreground">{detail}</p> : null}
        </div>
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-brand/15 bg-brand-soft/50 text-brand">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function WorkspaceCard({
  to,
  title,
  description,
  meta,
  icon: Icon,
}: {
  to: "/admin/products" | "/admin/categories" | "/admin/brands" | "/admin/settings";
  title: string;
  description: string;
  meta: string;
  icon: typeof Package;
}) {
  return (
    <Link
      to={to}
      className="group rounded-3xl border border-hairline bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl border border-brand/15 bg-brand-soft/50 text-brand">
          <Icon className="h-5 w-5" />
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-brand rtl:rotate-180 rtl:group-hover:-translate-x-1" />
      </div>
      <h2 className="mt-5 font-display text-lg font-black">{title}</h2>
      <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{description}</p>
      <div className="mt-4 rounded-xl bg-muted/60 px-3 py-2 text-xs font-bold text-foreground">{meta}</div>
    </Link>
  );
}

function formatActivity(activity: CommerceControlActivity, arabic: boolean): string {
  const action = activity.action.replaceAll(".", " ");
  const target = activity.object_type ? ` · ${activity.object_type}` : "";
  return arabic ? `${action}${target}` : `${action}${target}`;
}

function CommerceControlCenter() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      setSnapshot(await getCommerceControlCenterSnapshot());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load control center");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const products = snapshot?.products;
  const presentation = snapshot?.presentation;

  return (
    <div className="space-y-7" dir={arabic ? "rtl" : "ltr"}>
      <div>
        <PageHeader
          eyebrow="GT COMMERCE OS"
          title={arabic ? "مركز التحكم في المتجر" : "Commerce Control Center"}
        />
        <div className="-mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            {arabic
              ? "لوحة تشغيل موحدة للمنتجات والتصنيفات والعلامات التجارية والبنرات والبطاقات والصور والأشرطة المتحركة — على نفس مصدر البيانات الفعلي للمتجر."
              : "One operational surface for products, taxonomy, banners, cards, imagery and moving announcements — backed by the store's canonical commerce data."}
          </p>
          <Button variant="outline" onClick={() => void refresh()} disabled={loading} className="min-h-11">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {arabic ? "تحديث البيانات" : "Refresh data"}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label={arabic ? "إجمالي المنتجات" : "Total products"}
          value={products?.total ?? (loading ? "…" : 0)}
          detail={
            products
              ? `${products.active} ${arabic ? "نشط" : "active"} · ${products.draft} ${arabic ? "مسودة" : "draft"}`
              : undefined
          }
          icon={Package}
        />
        <Metric
          label={arabic ? "مخزون منخفض" : "Low stock"}
          value={products?.lowStock ?? (loading ? "…" : 0)}
          detail={arabic ? "منتجات نشطة بكمية ≤ 5" : "Active products with quantity ≤ 5"}
          icon={AlertTriangle}
        />
        <Metric
          label={arabic ? "أسطح التصميم" : "Visual surfaces"}
          value={presentation?.totalVisualSlots ?? (loading ? "…" : 0)}
          detail={
            presentation
              ? `${presentation.publishedVisualSlots} ${arabic ? "منشور" : "published"}`
              : undefined
          }
          icon={Layers3}
        />
        <Metric
          label={arabic ? "مكتبة الوسائط" : "Media library"}
          value={presentation?.mediaAssets ?? (loading ? "…" : 0)}
          detail={arabic ? "صور ومنتجات وبنرات وبطاقات" : "Product, banner, card and store imagery"}
          icon={ImageIcon}
        />
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand" />
          <h2 className="font-display text-xl font-black">
            {arabic ? "مساحات التحكم" : "Control workspaces"}
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <WorkspaceCard
            to="/admin/products"
            title={arabic ? "المنتجات والمخزون" : "Products & inventory"}
            description={
              arabic
                ? "إنشاء وتعديل المنتجات والأسعار والصور والمخزون وحالة النشر والترتيب التجاري."
                : "Create and edit products, pricing, imagery, inventory, publishing state and merchandising."
            }
            meta={products ? `${products.total} ${arabic ? "منتج" : "products"}` : "—"}
            icon={Boxes}
          />
          <WorkspaceCard
            to="/admin/categories"
            title={arabic ? "التصنيفات" : "Categories"}
            description={
              arabic
                ? "إدارة الهيكل الهرمي للتصنيفات والأسماء العربية والإنجليزية والصور والترتيب."
                : "Manage category hierarchy, bilingual labels, imagery, ordering and activation."
            }
            meta={snapshot ? `${snapshot.taxonomy.categories} ${arabic ? "تصنيف" : "categories"}` : "—"}
            icon={FolderTree}
          />
          <WorkspaceCard
            to="/admin/brands"
            title={arabic ? "العلامات التجارية" : "Brands"}
            description={
              arabic
                ? "إدارة العلامات والشعارات والوصف وحالة الظهور من قاعدة التجارة الأصلية."
                : "Manage brand identity, logos, descriptions and storefront visibility."
            }
            meta={snapshot ? `${snapshot.taxonomy.brands} ${arabic ? "علامة" : "brands"}` : "—"}
            icon={Tags}
          />
          <WorkspaceCard
            to="/admin/settings"
            title={arabic ? "Store Studio" : "Store Studio"}
            description={
              arabic
                ? "تحكم في البنرات والبطاقات والخلفيات والصور والأشرطة الإعلانية المتحركة مع Draft / Publish."
                : "Control banners, cards, backgrounds, media and moving announcement bars with Draft / Publish."
            }
            meta={
              presentation
                ? `${presentation.byType.banner} ${arabic ? "بانر" : "banners"} · ${presentation.byType.card} ${arabic ? "بطاقات" : "cards"} · ${presentation.announcements} ${arabic ? "شريط" : "bars"}`
                : "—"
            }
            icon={Megaphone}
          />
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <div className="rounded-3xl border border-hairline bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">
                {arabic ? "Presentation Layer" : "Presentation Layer"}
              </p>
              <h2 className="mt-1 font-display text-lg font-black">
                {arabic ? "البنرات والبطاقات والأشرطة" : "Banners, cards & announcement bars"}
              </h2>
            </div>
            <Link to="/admin/settings">
              <Button variant="outline" size="sm">{arabic ? "فتح الاستوديو" : "Open Studio"}</Button>
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [arabic ? "بنرات" : "Banners", presentation?.byType.banner ?? 0],
              [arabic ? "بطاقات" : "Cards", presentation?.byType.card ?? 0],
              [arabic ? "Hero" : "Hero", presentation?.byType.hero ?? 0],
              [arabic ? "خلفيات" : "Backgrounds", presentation?.byType.background ?? 0],
              [arabic ? "أشرطة منشورة" : "Published bars", presentation?.publishedAnnouncements ?? 0],
              [arabic ? "مسودات الأشرطة" : "Draft bars", presentation?.draftAnnouncements ?? 0],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-2xl border border-hairline bg-background p-4">
                <p className="text-xs font-bold text-muted-foreground">{label}</p>
                <p className="mt-2 text-2xl font-black">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-hairline bg-card p-5 shadow-soft">
          <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">
            {arabic ? "Audit Trail" : "Audit Trail"}
          </p>
          <h2 className="mt-1 font-display text-lg font-black">
            {arabic ? "آخر النشاطات" : "Recent activity"}
          </h2>
          <div className="mt-4 grid gap-2">
            {snapshot?.recentActivity.length ? (
              snapshot.recentActivity.map((activity) => (
                <div key={activity.id} className="rounded-2xl border border-hairline bg-background px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-xs font-extrabold">
                      {formatActivity(activity, arabic)}
                    </span>
                    <time className="shrink-0 text-[10px] text-muted-foreground">
                      {new Intl.DateTimeFormat(arabic ? "ar" : "en", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(activity.created_at))}
                    </time>
                  </div>
                  {activity.object_id ? (
                    <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground">
                      {activity.object_id}
                    </p>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="grid min-h-40 place-items-center rounded-2xl border border-dashed border-hairline text-sm text-muted-foreground">
                {loading
                  ? arabic
                    ? "جاري تحميل سجل النشاط…"
                    : "Loading activity…"
                  : arabic
                    ? "لا توجد نشاطات مسجلة بعد"
                    : "No recorded activity yet"}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
