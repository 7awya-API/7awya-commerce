import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  ImageIcon,
  Layers3,
  Megaphone,
  Palette,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  createMediaUploadTicket,
  finalizeMediaUpload,
  getCommerceStudioSnapshot,
  publishStoreAnnouncement,
  publishVisualSlot,
  saveStoreAnnouncement,
  saveVisualSlotDraft,
  type CommerceAnnouncement,
  type CommerceMediaAsset,
  type CommerceVisualSlot,
} from "@/lib/api/commerce-studio.functions";
import { compressStoreImage } from "@/lib/media/compress-store-image";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({ meta: [{ title: "GT COMMERCE OS — Store Studio — HΛW¥Λ STORE" }] }),
  component: StoreStudioPage,
});

type Tab = "appearance" | "media" | "announcements";
type MediaKind = "product" | "background" | "hero" | "banner" | "card" | "category" | "other";
type VisualValue = {
  imageUrl: string;
  backgroundColor: string;
  overlayColor: string;
  overlayOpacity: number;
  fit: "cover" | "contain" | "fill";
  position: "center" | "top" | "bottom" | "left" | "right";
};

const EMPTY_VISUAL: VisualValue = {
  imageUrl: "",
  backgroundColor: "",
  overlayColor: "",
  overlayOpacity: 0,
  fit: "cover",
  position: "center",
};

const inputClass =
  "h-11 w-full rounded-xl border border-hairline bg-background px-3 text-sm text-foreground outline-none transition focus:border-brand/50 focus:ring-2 focus:ring-brand/15";
const textareaClass = `${inputClass} min-h-24 resize-y py-3`;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-xs font-bold text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  );
}

function normalizeVisual(value: unknown): VisualValue {
  if (!value || typeof value !== "object") return { ...EMPTY_VISUAL };
  const raw = value as Partial<VisualValue>;
  return {
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl : "",
    backgroundColor: typeof raw.backgroundColor === "string" ? raw.backgroundColor : "",
    overlayColor: typeof raw.overlayColor === "string" ? raw.overlayColor : "",
    overlayOpacity: typeof raw.overlayOpacity === "number" ? raw.overlayOpacity : 0,
    fit: raw.fit === "contain" || raw.fit === "fill" ? raw.fit : "cover",
    position:
      raw.position === "top" ||
      raw.position === "bottom" ||
      raw.position === "left" ||
      raw.position === "right"
        ? raw.position
        : "center",
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function StoreStudioPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [tab, setTab] = useState<Tab>("appearance");
  const [visualSlots, setVisualSlots] = useState<CommerceVisualSlot[]>([]);
  const [announcements, setAnnouncements] = useState<CommerceAnnouncement[]>([]);
  const [media, setMedia] = useState<CommerceMediaAsset[]>([]);
  const [selectedSlotKey, setSelectedSlotKey] = useState("home.background");
  const [visual, setVisual] = useState<VisualValue>({ ...EMPTY_VISUAL });
  const [mediaKind, setMediaKind] = useState<MediaKind>("product");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [announcement, setAnnouncement] = useState({
    textAr: "",
    textEn: "",
    linkUrl: "",
    background: "#101114",
    foreground: "#ffffff",
    speed: 28,
    priority: 0,
  });

  const refresh = useCallback(
    async (slotKey: string) => {
      setLoading(true);
      try {
        const snapshot = await getCommerceStudioSnapshot();
        setVisualSlots(snapshot.visualSlots);
        setAnnouncements(snapshot.announcements);
        setMedia(snapshot.media);
        const selected =
          snapshot.visualSlots.find((slot) => slot.slot_key === slotKey) ?? snapshot.visualSlots[0];
        if (selected) {
          setSelectedSlotKey(selected.slot_key);
          setVisual(normalizeVisual(selected.draft_value));
        }
      } catch (cause) {
        toast.error(
          cause instanceof Error
            ? cause.message
            : arabic
              ? "تعذر تحميل الاستوديو"
              : "Unable to load studio",
        );
      } finally {
        setLoading(false);
      }
    },
    [arabic],
  );

  useEffect(() => {
    void refresh("home.background");
  }, [refresh]);

  const selectedSlot = useMemo(
    () => visualSlots.find((slot) => slot.slot_key === selectedSlotKey) ?? null,
    [selectedSlotKey, visualSlots],
  );

  const chooseSlot = (slot: CommerceVisualSlot) => {
    setSelectedSlotKey(slot.slot_key);
    setVisual(normalizeVisual(slot.draft_value));
  };

  const saveVisual = async (publish: boolean) => {
    setBusy(true);
    try {
      await saveVisualSlotDraft({ data: { slotKey: selectedSlotKey, value: visual } });
      if (publish) await publishVisualSlot({ data: { slotKey: selectedSlotKey } });
      toast.success(
        publish
          ? arabic
            ? "تم نشر التصميم على المتجر"
            : "Design published to the store"
          : arabic
            ? "تم حفظ المسودة"
            : "Draft saved",
      );
      await refresh(selectedSlotKey);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : arabic ? "تعذر الحفظ" : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const uploadFile = async (file: File) => {
    setBusy(true);
    try {
      const optimized = await compressStoreImage(file, mediaKind);
      const ticket = await createMediaUploadTicket({
        data: { kind: mediaKind, mimeType: "image/webp" },
      });
      const { supabase } = await import("@/integrations/supabase/client");
      const { error } = await supabase.storage
        .from(ticket.bucket)
        .uploadToSignedUrl(ticket.path, ticket.token, optimized.blob, {
          contentType: "image/webp",
          cacheControl: "31536000",
        });
      if (error) throw error;

      await finalizeMediaUpload({
        data: {
          bucket: ticket.bucket,
          path: ticket.path,
          publicUrl: ticket.publicUrl,
          originalFilename: optimized.filename,
          mimeType: "image/webp",
          byteSize: optimized.outputBytes,
          width: optimized.width,
          height: optimized.height,
          kind: mediaKind,
          altAr: "",
          altEn: "",
        },
      });

      toast.success(
        arabic
          ? `تم رفع الصورة — ${formatBytes(optimized.outputBytes)}${optimized.savedPercent ? ` · توفير ${optimized.savedPercent}%` : ""}`
          : `Image uploaded — ${formatBytes(optimized.outputBytes)}${optimized.savedPercent ? ` · ${optimized.savedPercent}% smaller` : ""}`,
      );
      await refresh(selectedSlotKey);
      setTab("media");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : arabic ? "فشل رفع الصورة" : "Image upload failed",
      );
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const saveAnnouncement = async () => {
    setBusy(true);
    try {
      await saveStoreAnnouncement({
        data: {
          ...announcement,
          direction: "auto",
          startsAt: null,
          endsAt: null,
        },
      });
      setAnnouncement((current) => ({ ...current, textAr: "", textEn: "", linkUrl: "" }));
      toast.success(arabic ? "تم حفظ الإعلان كمسودة" : "Announcement saved as draft");
      await refresh(selectedSlotKey);
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : arabic
            ? "تعذر حفظ الإعلان"
            : "Unable to save announcement",
      );
    } finally {
      setBusy(false);
    }
  };

  const publishAnnouncement = async (id: string) => {
    setBusy(true);
    try {
      await publishStoreAnnouncement({ data: { id } });
      toast.success(arabic ? "تم نشر الشريط الإعلاني" : "Announcement published");
      await refresh(selectedSlotKey);
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : arabic ? "تعذر النشر" : "Publish failed",
      );
    } finally {
      setBusy(false);
    }
  };

  const tabs: Array<{ id: Tab; label: string; Icon: typeof Palette }> = [
    { id: "appearance", label: arabic ? "تصميم المتجر" : "Appearance", Icon: Palette },
    { id: "media", label: arabic ? "مكتبة الوسائط" : "Media Library", Icon: ImageIcon },
    {
      id: "announcements",
      label: arabic ? "الأشرطة الإعلانية" : "Announcement Bars",
      Icon: Megaphone,
    },
  ];

  return (
    <div className="space-y-6" dir={arabic ? "rtl" : "ltr"}>
      <PageHeader eyebrow="GT COMMERCE OS" title={arabic ? "Store Studio" : "Store Studio"} />
      <div className="-mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          {arabic
            ? "تحكم بصري مركزي للخلفيات، بطاقات المنتجات، البنرات، الصور والأشرطة المتحركة مع Draft / Preview / Publish."
            : "Central visual control for backgrounds, product cards, banners, imagery and moving announcements with Draft / Preview / Publish."}
        </p>
        <Button
          variant="outline"
          onClick={() => void refresh(selectedSlotKey)}
          disabled={loading || busy}
          className="min-h-11"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {arabic ? "تحديث" : "Refresh"}
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto rounded-2xl border border-hairline bg-card p-2 shadow-soft">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              tab === id
                ? "bg-brand text-brand-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === "appearance" ? (
        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft">
            <div className="mb-3 flex items-center gap-2">
              <Layers3 className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-extrabold">
                {arabic ? "مناطق المتجر" : "Store surfaces"}
              </h2>
            </div>
            <div className="grid gap-2">
              {visualSlots.map((slot) => (
                <button
                  key={slot.slot_key}
                  type="button"
                  onClick={() => chooseSlot(slot)}
                  className={`min-h-14 rounded-2xl border px-3 py-2 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                    slot.slot_key === selectedSlotKey
                      ? "border-brand/45 bg-brand-soft/45"
                      : "border-hairline bg-background hover:border-brand/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold">
                      {arabic ? slot.label_ar : slot.label_en}
                    </span>
                    {slot.published_at ? <Check className="h-4 w-4 text-emerald-600" /> : null}
                  </div>
                  <span className="mt-1 block truncate font-mono text-[10px] text-muted-foreground">
                    {slot.slot_key}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-hairline bg-card p-4 shadow-soft sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">
                  VISUAL SLOT
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold">
                  {selectedSlot ? (arabic ? selectedSlot.label_ar : selectedSlot.label_en) : "—"}
                </h2>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={busy || !selectedSlot}
                  onClick={() => void saveVisual(false)}
                  className="min-h-11"
                >
                  <Save className="h-4 w-4" />
                  {arabic ? "حفظ مسودة" : "Save draft"}
                </Button>
                <Button
                  disabled={busy || !selectedSlot}
                  onClick={() => void saveVisual(true)}
                  className="min-h-11 bg-brand text-brand-foreground"
                >
                  <Sparkles className="h-4 w-4" />
                  {arabic ? "نشر" : "Publish"}
                </Button>
              </div>
            </div>

            <div
              className="relative mt-5 min-h-64 overflow-hidden rounded-3xl border border-hairline bg-surface shadow-inner"
              style={{
                backgroundColor: visual.backgroundColor || undefined,
                backgroundImage: visual.imageUrl
                  ? `url(${JSON.stringify(visual.imageUrl).slice(1, -1)})`
                  : undefined,
                backgroundSize: visual.fit,
                backgroundPosition: visual.position,
                backgroundRepeat: "no-repeat",
              }}
            >
              {visual.overlayColor && visual.overlayOpacity > 0 ? (
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: visual.overlayColor, opacity: visual.overlayOpacity }}
                />
              ) : null}
              <div className="relative grid min-h-64 place-items-center p-6 text-center">
                <div className="rounded-2xl border border-white/15 bg-black/35 px-5 py-4 text-white shadow-xl backdrop-blur-md">
                  <p className="text-[10px] font-black uppercase tracking-[.2em]">LIVE PREVIEW</p>
                  <p className="mt-1 text-sm font-bold">HΛW¥Λ STORE · GT COMMERCE</p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label={arabic ? "رابط الصورة" : "Image URL"}>
                <input
                  value={visual.imageUrl}
                  onChange={(e) => setVisual((v) => ({ ...v, imageUrl: e.target.value }))}
                  className={inputClass}
                  dir="ltr"
                />
              </Field>
              <Field label={arabic ? "لون الخلفية" : "Background color"}>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={
                      /^#[0-9a-f]{6}$/i.test(visual.backgroundColor)
                        ? visual.backgroundColor
                        : "#ffffff"
                    }
                    onChange={(e) => setVisual((v) => ({ ...v, backgroundColor: e.target.value }))}
                    className="h-11 w-14 rounded-xl border border-hairline bg-background p-1"
                  />
                  <input
                    value={visual.backgroundColor}
                    onChange={(e) => setVisual((v) => ({ ...v, backgroundColor: e.target.value }))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </Field>
              <Field label={arabic ? "لون طبقة التعتيم" : "Overlay color"}>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={
                      /^#[0-9a-f]{6}$/i.test(visual.overlayColor) ? visual.overlayColor : "#000000"
                    }
                    onChange={(e) => setVisual((v) => ({ ...v, overlayColor: e.target.value }))}
                    className="h-11 w-14 rounded-xl border border-hairline bg-background p-1"
                  />
                  <input
                    value={visual.overlayColor}
                    onChange={(e) => setVisual((v) => ({ ...v, overlayColor: e.target.value }))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </Field>
              <Field
                label={`${arabic ? "شفافية التعتيم" : "Overlay opacity"} · ${Math.round(visual.overlayOpacity * 100)}%`}
              >
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={visual.overlayOpacity}
                  onChange={(e) =>
                    setVisual((v) => ({ ...v, overlayOpacity: Number(e.target.value) }))
                  }
                  className="h-11 w-full accent-[var(--brand)]"
                />
              </Field>
              <Field label={arabic ? "احتواء الصورة" : "Image fit"}>
                <select
                  value={visual.fit}
                  onChange={(e) =>
                    setVisual((v) => ({ ...v, fit: e.target.value as VisualValue["fit"] }))
                  }
                  className={inputClass}
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                  <option value="fill">Fill</option>
                </select>
              </Field>
              <Field label={arabic ? "موضع الصورة" : "Image position"}>
                <select
                  value={visual.position}
                  onChange={(e) =>
                    setVisual((v) => ({
                      ...v,
                      position: e.target.value as VisualValue["position"],
                    }))
                  }
                  className={inputClass}
                >
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </Field>
            </div>

            {media.length ? (
              <div className="mt-5">
                <p className="mb-2 text-xs font-extrabold text-muted-foreground">
                  {arabic ? "اختر من مكتبة الصور" : "Choose from media library"}
                </p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {media.slice(0, 30).map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() =>
                        setVisual((value) => ({ ...value, imageUrl: asset.public_url }))
                      }
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                        visual.imageUrl === asset.public_url ? "border-brand" : "border-hairline"
                      }`}
                    >
                      <img
                        src={asset.public_url}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      ) : null}

      {tab === "media" ? (
        <div className="space-y-5">
          <section className="rounded-3xl border border-hairline bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">
                  SMART MEDIA PIPELINE
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold">
                  {arabic ? "رفع وضغط الصور" : "Upload & optimize"}
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
                  {arabic
                    ? "الضغط والتحويل إلى WebP يتمان على جهازك قبل الرفع. يتم تقليل الأبعاد تلقائيًا حسب مكان الاستخدام، ثم الرفع بتذكرة موقعة آمنة."
                    : "Compression and WebP conversion happen on-device before upload. Dimensions are optimized for the selected use, then uploaded with a secure signed ticket."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={mediaKind}
                  onChange={(e) => setMediaKind(e.target.value as MediaKind)}
                  className={`${inputClass} w-auto min-w-40`}
                >
                  <option value="product">Product</option>
                  <option value="background">Background</option>
                  <option value="hero">Hero</option>
                  <option value="banner">Banner</option>
                  <option value="card">Card</option>
                  <option value="category">Category</option>
                  <option value="other">Other</option>
                </select>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadFile(file);
                  }}
                />
                <Button
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-11 bg-brand text-brand-foreground"
                >
                  <Upload className="h-4 w-4" />
                  {busy
                    ? arabic
                      ? "جارٍ المعالجة"
                      : "Processing"
                    : arabic
                      ? "رفع صورة"
                      : "Upload image"}
                </Button>
              </div>
            </div>
          </section>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />
              ))}
            </div>
          ) : media.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {media.map((asset) => (
                <article
                  key={asset.id}
                  className="overflow-hidden rounded-2xl border border-hairline bg-card shadow-soft"
                >
                  <div className="aspect-[4/3] bg-surface">
                    <img
                      src={asset.public_url}
                      alt={asset.alt_en || asset.alt_ar || ""}
                      className="h-full w-full object-contain p-2"
                      loading="lazy"
                    />
                  </div>
                  <div className="border-t border-hairline p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-xs font-extrabold">
                        {asset.original_filename}
                      </p>
                      <span className="rounded-full bg-brand-soft px-2 py-1 text-[9px] font-black uppercase text-brand">
                        {asset.kind}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ""}
                      {formatBytes(asset.byte_size)}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(asset.public_url);
                        toast.success(arabic ? "تم نسخ رابط الصورة" : "Image URL copied");
                      }}
                      className="mt-2 min-h-9 w-full rounded-xl border border-hairline text-[11px] font-bold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                    >
                      {arabic ? "نسخ الرابط" : "Copy URL"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid min-h-72 place-items-center rounded-3xl border border-dashed border-hairline bg-card p-8 text-center">
              <div>
                <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm font-extrabold">
                  {arabic ? "مكتبة الوسائط فارغة" : "Media library is empty"}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {tab === "announcements" ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(380px,.8fr)_minmax(0,1.2fr)]">
          <section className="rounded-3xl border border-hairline bg-card p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand">
                <Plus className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[.16em] text-brand">
                  ANNOUNCEMENT
                </p>
                <h2 className="text-lg font-extrabold">
                  {arabic ? "شريط إعلاني جديد" : "New announcement bar"}
                </h2>
              </div>
            </div>
            <div className="mt-5 grid gap-4">
              <Field label={arabic ? "النص العربي" : "Arabic text"}>
                <textarea
                  value={announcement.textAr}
                  onChange={(e) => setAnnouncement((v) => ({ ...v, textAr: e.target.value }))}
                  className={textareaClass}
                  dir="rtl"
                />
              </Field>
              <Field label={arabic ? "النص الإنجليزي" : "English text"}>
                <textarea
                  value={announcement.textEn}
                  onChange={(e) => setAnnouncement((v) => ({ ...v, textEn: e.target.value }))}
                  className={textareaClass}
                  dir="ltr"
                />
              </Field>
              <Field label={arabic ? "الرابط" : "Link"}>
                <input
                  value={announcement.linkUrl}
                  onChange={(e) => setAnnouncement((v) => ({ ...v, linkUrl: e.target.value }))}
                  className={inputClass}
                  dir="ltr"
                  placeholder="/offers or https://..."
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={arabic ? "الخلفية" : "Background"}>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={announcement.background}
                      onChange={(e) =>
                        setAnnouncement((v) => ({ ...v, background: e.target.value }))
                      }
                      className="h-11 w-14 rounded-xl border border-hairline bg-background p-1"
                    />
                    <input
                      value={announcement.background}
                      onChange={(e) =>
                        setAnnouncement((v) => ({ ...v, background: e.target.value }))
                      }
                      className={inputClass}
                      dir="ltr"
                    />
                  </div>
                </Field>
                <Field label={arabic ? "لون النص" : "Text color"}>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={announcement.foreground}
                      onChange={(e) =>
                        setAnnouncement((v) => ({ ...v, foreground: e.target.value }))
                      }
                      className="h-11 w-14 rounded-xl border border-hairline bg-background p-1"
                    />
                    <input
                      value={announcement.foreground}
                      onChange={(e) =>
                        setAnnouncement((v) => ({ ...v, foreground: e.target.value }))
                      }
                      className={inputClass}
                      dir="ltr"
                    />
                  </div>
                </Field>
                <Field label={`${arabic ? "السرعة" : "Speed"} · ${announcement.speed}`}>
                  <input
                    type="range"
                    min="8"
                    max="120"
                    value={announcement.speed}
                    onChange={(e) =>
                      setAnnouncement((v) => ({ ...v, speed: Number(e.target.value) }))
                    }
                    className="h-11 accent-[var(--brand)]"
                  />
                </Field>
                <Field label={arabic ? "الأولوية" : "Priority"}>
                  <input
                    type="number"
                    value={announcement.priority}
                    onChange={(e) =>
                      setAnnouncement((v) => ({ ...v, priority: Number(e.target.value) }))
                    }
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
            <div
              className="mt-5 overflow-hidden rounded-2xl border border-hairline"
              style={{ background: announcement.background, color: announcement.foreground }}
            >
              <div className="flex min-h-11 w-max min-w-full items-center justify-center whitespace-nowrap px-6 text-xs font-extrabold">
                {announcement.textAr ||
                  announcement.textEn ||
                  (arabic ? "معاينة الشريط الإعلاني" : "Announcement preview")}
              </div>
            </div>
            <Button
              onClick={() => void saveAnnouncement()}
              disabled={busy || !announcement.textAr.trim() || !announcement.textEn.trim()}
              className="mt-5 min-h-11 w-full bg-brand text-brand-foreground"
            >
              <Save className="h-4 w-4" />
              {arabic ? "حفظ كمسودة" : "Save draft"}
            </Button>
          </section>

          <section className="rounded-3xl border border-hairline bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-extrabold">
                {arabic ? "الأشرطة الحالية" : "Current bars"}
              </h2>
            </div>
            <div className="grid gap-3">
              {announcements.length ? (
                announcements.map((item) => (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-hairline bg-background"
                  >
                    <div
                      className="flex min-h-11 items-center justify-center overflow-hidden px-4 text-center text-xs font-extrabold"
                      style={{ background: item.background, color: item.foreground }}
                    >
                      <span className="truncate">{arabic ? item.text_ar : item.text_en}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 p-3">
                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-black uppercase ${item.status === "published" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}
                      >
                        {item.status}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {arabic ? "السرعة" : "Speed"}: {item.speed}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {arabic ? "الأولوية" : "Priority"}: {item.priority}
                      </span>
                      <div className="ms-auto">
                        {item.status !== "published" ? (
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => void publishAnnouncement(item.id)}
                            className="min-h-9 bg-brand text-brand-foreground"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            {arabic ? "نشر" : "Publish"}
                          </Button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                            <Check className="h-3.5 w-3.5" />
                            {arabic ? "منشور" : "Live"}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-hairline text-center text-sm text-muted-foreground">
                  {arabic ? "لا توجد أشرطة إعلانية بعد" : "No announcement bars yet"}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
