import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LocateFixed, MapPin, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LanguageToggle } from "@/components/common/language-toggle";
import { RotatingSearchHint } from "@/components/common/rotating-search-hint";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { GtBalanceChip } from "@/components/commerce/gt-balance-chip";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

const STORAGE_KEY = "gt-delivery-location";

export function MobileDeliveryHeader({ onSearch }: { onSearch: () => void }) {
  const { country } = useCountry();
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState(arabic ? "اختر" : "Choose");
  const [coords, setCoords] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setLabel(stored);
    } catch {
      // Storage is optional; keep the deterministic default.
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords: position }) => {
        setCoords(`${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`);
        setLabel(arabic ? "الموقع الحالي" : "Current location");
      },
      () => {
        setLabel(arabic ? "الموقع الحالي" : "Current location");
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 },
    );
  };

  const confirm = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, label);
    } catch {
      // Non-critical.
    }
    setOpen(false);
  };

  return (
    <>
      <div
        className="bg-white/96 px-3 pb-2 pt-2 shadow-[0_8px_24px_-22px_rgba(15,23,42,.55)] backdrop-blur-xl md:hidden"
        data-reference-mobile-header
        data-global-commerce-header
      >
        <div className="mb-2 flex min-w-0 items-center gap-1.5">
          <CountrySwitcher compact />
          <LanguageToggle compact />
          <GtBalanceChip compact />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ms-auto grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
            aria-label={arabic ? "اختر موقع التوصيل" : "Choose delivery location"}
            title={`${label} · ${arabic ? country.nameAr : country.name}`}
          >
            <MapPin className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="flex h-11 w-full items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 text-start shadow-[0_8px_22px_-18px_rgba(23,105,224,.72)] transition-[border-color,box-shadow,transform] active:scale-[.995] active:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/25"
          aria-label={arabic ? "فتح البحث الذكي" : "Open smart search"}
          data-global-smart-search-trigger
        >
          <Search className="h-4 w-4 shrink-0 text-neutral-700" aria-hidden />
          <RotatingSearchHint className="min-w-0 flex-1 text-[12px]" />
          <span className="rounded-full bg-blue-50 px-2 py-1 text-[8px] font-black text-[#1769e0]">
            {arabic ? "بحث ذكي" : "SMART"}
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[140] flex flex-col bg-white md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-14 items-center justify-between border-b border-neutral-100 px-3">
              <strong className="text-sm font-black">
                {arabic ? "اختر موقعك" : "Choose your location"}
              </strong>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={arabic ? "إغلاق" : "Close"}
                className="grid h-9 w-9 place-items-center rounded-full bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative min-h-0 flex-1 overflow-hidden bg-[#d8edf5]">
              <div
                className="absolute inset-0 opacity-70"
                aria-hidden
                style={{
                  backgroundImage:
                    "linear-gradient(28deg, transparent 46%, rgba(255,255,255,.9) 47%, rgba(255,255,255,.9) 52%, transparent 53%), linear-gradient(118deg, transparent 46%, rgba(220,210,190,.8) 47%, rgba(220,210,190,.8) 52%, transparent 53%)",
                  backgroundSize: "86px 86px, 120px 120px",
                }}
              />
              <div className="absolute inset-x-3 top-3 z-10 flex h-11 items-center gap-2 rounded-lg bg-white px-3 shadow-md">
                <Search className="h-4 w-4 text-neutral-500" />
                <span className="text-[11px] text-neutral-500">
                  {arabic ? "دوّر على المبنى، المنطقة..." : "Search building or area..."}
                </span>
              </div>

              <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 text-center">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-neutral-950 text-white shadow-xl">
                  <MapPin className="h-5 w-5 fill-white" />
                </span>
                <span className="mt-1 block rounded bg-white px-2 py-1 text-[9px] font-bold shadow">
                  {coords || (arabic ? "حدد موقعك على الخريطة" : "Pin your location")}
                </span>
              </div>

              <button
                type="button"
                onClick={useCurrentLocation}
                className="absolute bottom-28 end-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white text-neutral-950 shadow-lg"
                aria-label={arabic ? "الموقع الحالي" : "Current location"}
              >
                <LocateFixed className="h-5 w-5" />
              </button>

              <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-2xl bg-white p-4 shadow-[0_-10px_28px_-20px_rgba(0,0,0,.4)]">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 fill-neutral-950" />
                  <div>
                    <strong className="block text-sm font-black">{label}</strong>
                    <span className="text-[10px] text-neutral-500">
                      {arabic ? country.nameAr : country.name}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={confirm}
                  className="mt-4 h-11 w-full rounded-sm bg-[#1769e0] text-xs font-black text-white"
                >
                  {arabic ? "تأكيد الموقع" : "Confirm location"}
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
