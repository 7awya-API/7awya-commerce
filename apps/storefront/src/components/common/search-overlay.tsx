import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LayoutGrid, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";
import { getNavCategories, type CatalogCategory } from "@/lib/api/catalog.functions";
import { RotatingSearchPrompt } from "@/components/common/rotating-search-prompt";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, dir } = useLanguage();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);

  useEffect(() => {
    if (!open) return;

    let active = true;
    getNavCategories()
      .then((rows) => {
        if (active) setCategories(rows.slice(0, 10));
      })
      .catch(() => {
        if (active) setCategories([]);
      });

    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      active = false;
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      setFocused(false);
      setLoading(false);
      setError("");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;

      if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = query.trim();
    if (!normalized) {
      setError(lang === "ar" ? "اكتب كلمة أو اسم منتج للبحث." : "Enter a product or keyword.");
      inputRef.current?.focus();
      return;
    }

    setError("");
    setLoading(true);
    window.location.assign(`/search?query=${encodeURIComponent(normalized)}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[60] bg-foreground/35 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="mx-auto mt-3 max-h-[92vh] w-[min(calc(100%-1rem),720px)] overflow-hidden rounded-2xl border border-gold/20 bg-background/95 shadow-elevated backdrop-blur-xl sm:mt-10"
            dir={dir}
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.search")}
          >
            <form onSubmit={submit} role="search" aria-busy={loading} className="p-3 sm:p-4">
              <div className="relative flex h-12 items-center rounded-full border border-hairline bg-surface transition-colors focus-within:border-gold/70 focus-within:bg-background">
                <Search className="pointer-events-none absolute start-4 h-4 w-4 text-muted-foreground" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    if (error) setError("");
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  autoComplete="off"
                  className="h-full w-full bg-transparent ps-11 pe-24 text-sm text-foreground outline-none"
                  placeholder={focused || query ? t("header.searchPlaceholder") : ""}
                  aria-label={t("nav.search")}
                  aria-invalid={Boolean(error)}
                  aria-describedby="mobile-search-status"
                />
                <RotatingSearchPrompt active={!focused && query.length === 0} />
                <button
                  type="submit"
                  className="absolute end-1.5 inline-flex h-9 min-w-16 items-center justify-center rounded-full bg-forest-green px-3 text-[11px] font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {loading ? (lang === "ar" ? "بحث…" : "Search…") : t("nav.search")}
                </button>
              </div>
              <div className="mt-2 flex min-h-11 items-center justify-between gap-3 px-1">
                <span id="mobile-search-status" className="text-xs text-destructive" aria-live="polite">
                  {error}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  aria-label={lang === "ar" ? "إغلاق البحث" : "Close search"}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="border-t border-hairline p-5">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                <LayoutGrid className="h-3.5 w-3.5 text-gold" />
                {lang === "ar" ? "تصفح الأقسام" : "Browse categories"}
              </div>

              {categories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate({
                          to: "/catalog/$category",
                          params: { category: category.slug },
                        });
                      }}
                      className="inline-flex min-h-11 items-center rounded-full border border-hairline px-4 py-2 text-xs font-semibold transition-colors hover:border-gold/50 hover:bg-brand-soft hover:text-forest-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      {lang === "ar" ? category.name_ar : category.name_en}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {lang === "ar"
                    ? "ستظهر الأقسام هنا تلقائيًا عند توفرها في WooCommerce."
                    : "WooCommerce categories will appear here automatically when available."}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
