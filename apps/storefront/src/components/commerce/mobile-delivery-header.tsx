import { AnimatePresence, motion } from "framer-motion";
import { LocateFixed, LoaderCircle, MapPin, MapPinned, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LanguageToggle } from "@/components/common/language-toggle";
import { RotatingSearchHint } from "@/components/common/rotating-search-hint";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { GtBalanceChip } from "@/components/commerce/gt-balance-chip";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

const STORAGE_KEY = "gt-delivery-location";

type DeliveryLocation = {
  label: string;
  latitude?: number;
  longitude?: number;
  source: "gps" | "manual";
};

type LocationStatus = "idle" | "locating" | "ready" | "error";

function readStoredLocation(): DeliveryLocation | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    try {
      const parsed = JSON.parse(stored) as Partial<DeliveryLocation>;
      if (typeof parsed.label === "string" && parsed.label.trim()) {
        return {
          label: parsed.label.trim(),
          latitude: typeof parsed.latitude === "number" ? parsed.latitude : undefined,
          longitude: typeof parsed.longitude === "number" ? parsed.longitude : undefined,
          source: parsed.source === "gps" ? "gps" : "manual",
        };
      }
    } catch {
      // Backward compatibility with the former plain-string storage format.
      return { label: stored, source: "manual" };
    }
  } catch {
    // Storage is optional.
  }
  return null;
}

export function MobileDeliveryHeader({ onSearch }: { onSearch: () => void }) {
  const { country } = useCountry();
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<DeliveryLocation | null>(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
    setSelected(readStoredLocation());
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const useCurrentLocation = () => {
    setError("");
    if (!navigator.geolocation) {
      setStatus("error");
      setError(
        arabic
          ? "المتصفح لا يدعم تحديد الموقع. اكتب منطقتك أو عنوانك يدويًا."
          : "Location is not supported by this browser. Enter your area or address manually.",
      );
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const location: DeliveryLocation = {
          label: arabic ? "موقعي الحالي" : "Current location",
          latitude: Number(coords.latitude.toFixed(6)),
          longitude: Number(coords.longitude.toFixed(6)),
          source: "gps",
        };
        setSelected(location);
        setStatus("ready");
      },
      (failure) => {
        setStatus("error");
        const denied = failure.code === failure.PERMISSION_DENIED;
        setError(
          denied
            ? arabic
              ? "تم رفض إذن الموقع. اسمح بالوصول من إعدادات المتصفح أو أدخل العنوان يدويًا."
              : "Location permission was denied. Allow access in browser settings or enter an address manually."
            : arabic
              ? "تعذر تحديد موقعك بدقة الآن. حاول مرة أخرى أو أدخل العنوان يدويًا."
              : "Your location could not be resolved accurately. Try again or enter an address manually.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 120000 },
    );
  };

  const applyManualLocation = () => {
    const value = draft.trim();
    if (value.length < 3) return;
    setSelected({ label: value, source: "manual" });
    setStatus("ready");
    setError("");
  };

  const confirm = () => {
    if (!selected) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch {
      // Persistence is optional; keep current session selection.
    }
    setOpen(false);
  };

  const locationLabel = selected?.label || (arabic ? "حدد موقع التوصيل" : "Set delivery location");

  const picker = (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[260] md:hidden"
          data-delivery-location-shell
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-[#061426]/60 backdrop-blur-[2px]"
            aria-label={arabic ? "إغلاق اختيار الموقع" : "Close location picker"}
            onClick={() => setOpen(false)}
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delivery-location-title"
            data-delivery-location-dialog
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[30px] border-t border-white/70 bg-background p-4 pb-[max(18px,env(safe-area-inset-bottom))] text-foreground shadow-[0_-26px_72px_-34px_rgba(2,12,27,.82)]"
          >
            <div
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted-foreground/25"
              aria-hidden
            />
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10">
                <MapPinned className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="delivery-location-title" className="text-[16px] font-black">
                  {arabic ? "موقع التوصيل" : "Delivery location"}
                </h2>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  {arabic
                    ? "استخدم GPS الحقيقي أو أدخل منطقتك يدويًا. لن نؤكد موقعًا لم يتم اختياره."
                    : "Use your real GPS position or enter your area manually. No location is confirmed until you choose it."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={arabic ? "إغلاق" : "Close"}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-card-foreground shadow-sm ring-1 ring-border"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <button
              type="button"
              data-use-current-location
              onClick={useCurrentLocation}
              disabled={status === "locating"}
              className="mt-5 flex min-h-14 w-full items-center gap-3 rounded-2xl border border-brand/20 bg-brand-soft px-4 text-start text-brand shadow-sm transition-transform active:scale-[.99] disabled:opacity-70"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground">
                {status === "locating" ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <LocateFixed className="h-4 w-4" aria-hidden />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[12px] font-black">
                  {status === "locating"
                    ? arabic
                      ? "جارٍ تحديد موقعك..."
                      : "Locating you..."
                    : arabic
                      ? "استخدم موقعي الحالي"
                      : "Use my current location"}
                </strong>
                <span className="mt-0.5 block text-[9px] opacity-75">
                  {arabic
                    ? "يعتمد على إذن الموقع في هاتفك"
                    : "Uses your phone's location permission"}
                </span>
              </span>
            </button>

            <div className="my-4 flex items-center gap-3 text-[9px] font-bold text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              <span>{arabic ? "أو أدخل العنوان" : "OR ENTER ADDRESS"}</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <div className="flex gap-2">
              <label className="flex min-h-12 flex-1 items-center gap-2 rounded-2xl border border-input bg-card px-3 shadow-sm focus-within:ring-2 focus-within:ring-brand/20">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") applyManualLocation();
                  }}
                  placeholder={arabic ? "المنطقة، الشارع أو المبنى" : "Area, street or building"}
                  aria-label={arabic ? "أدخل موقع التوصيل" : "Enter delivery location"}
                  className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-muted-foreground"
                />
              </label>
              <button
                type="button"
                onClick={applyManualLocation}
                disabled={draft.trim().length < 3}
                className="min-w-16 rounded-2xl bg-foreground px-3 text-[10px] font-black text-background disabled:opacity-35"
              >
                {arabic ? "اختيار" : "Use"}
              </button>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-[10px] font-bold leading-5 text-destructive"
              >
                {error}
              </p>
            ) : null}

            {selected ? (
              <div
                className="mt-4 rounded-2xl border border-border bg-card p-3 shadow-sm"
                data-selected-delivery-location
              >
                <div className="flex items-start gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] font-bold text-muted-foreground">
                      {arabic ? "الموقع المحدد" : "Selected location"}
                    </span>
                    <strong className="mt-0.5 block truncate text-[12px] font-black">
                      {selected.label}
                    </strong>
                    {selected.latitude !== undefined && selected.longitude !== undefined ? (
                      <span
                        className="mt-1 block font-mono text-[9px] text-muted-foreground"
                        dir="ltr"
                      >
                        {selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}
                      </span>
                    ) : null}
                  </div>
                  <span className="rounded-full bg-muted px-2 py-1 text-[8px] font-black text-muted-foreground">
                    {selected.source === "gps" ? "GPS" : arabic ? "يدوي" : "MANUAL"}
                  </span>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              data-confirm-delivery-location
              onClick={confirm}
              disabled={!selected}
              className="mt-4 h-12 w-full rounded-2xl bg-primary text-[12px] font-black text-primary-foreground shadow-[0_12px_30px_-20px_rgba(23,105,224,.9)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              {arabic ? "تأكيد موقع التوصيل" : "Confirm location"}
            </button>
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <>
      <div
        className="bg-background/96 px-3 pb-2 pt-2 shadow-[0_8px_24px_-22px_rgba(15,23,42,.55)] backdrop-blur-xl md:hidden"
        data-reference-mobile-header
        data-global-commerce-header
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <CountrySwitcher compact />
          <LanguageToggle compact />
          <GtBalanceChip compact />
        </div>

        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            data-delivery-location-trigger
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-3 text-start text-card-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25"
            aria-label={arabic ? "اختيار موقع التوصيل" : "Choose delivery location"}
          >
            <MapPinned className="h-4 w-4 shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-[10px] font-black">{locationLabel}</span>
            <span className="shrink-0 text-[8px] font-bold text-muted-foreground">
              {arabic ? country.nameAr : country.name}
            </span>
          </button>
          <ThemeToggle compact />
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="mt-2 flex h-11 w-full items-center gap-2 rounded-2xl border border-border bg-card px-3 text-start shadow-[0_8px_22px_-18px_rgba(23,105,224,.72)] transition-[border-color,box-shadow,transform] active:scale-[.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25"
          aria-label={arabic ? "فتح البحث الذكي" : "Open smart search"}
          data-global-smart-search-trigger
        >
          <Search className="h-4 w-4 shrink-0 text-card-foreground" aria-hidden />
          <RotatingSearchHint className="min-w-0 flex-1 text-[12px]" />
          <span className="rounded-full bg-brand-soft px-2 py-1 text-[8px] font-black text-brand">
            {arabic ? "بحث ذكي" : "SMART"}
          </span>
        </button>
      </div>
      {mounted ? createPortal(picker, document.body) : null}
    </>
  );
}
