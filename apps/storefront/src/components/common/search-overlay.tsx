import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search, X, Clock, Sparkles, LayoutGrid, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";
import { getNavCategories, type CatalogCategory } from "@/lib/api/catalog.functions";

const RECENT_KEY = "rw_recent_searches";
const MAX_RECENT = 6;

type SearchUi = {
  start: string;
  emptyHint: string;
  recent: string;
  suggestions: string;
  categories: string;
  voiceUnsupported: string;
  voice: string;
  close: string;
  bestDeals: string;
  bestSellers: string;
  newArrivals: string;
};

function getSearchUi(locale: string): SearchUi {
  const value = locale.toLowerCase();
  if (value.startsWith("ar")) {
    return {
      start: "ابدأ البحث",
      emptyHint: "اكتب اسم المنتج أو القسم الذي تبحث عنه وسنساعدك في الوصول إليه بسرعة.",
      recent: "عمليات البحث الأخيرة",
      suggestions: "اقتراحات",
      categories: "أقسام مقترحة",
      voiceUnsupported: "البحث الصوتي غير مدعوم في هذا المتصفح",
      voice: "بحث صوتي",
      close: "إغلاق",
      bestDeals: "أفضل العروض",
      bestSellers: "الأكثر مبيعًا",
      newArrivals: "وصل حديثًا",
    };
  }
  if (value.startsWith("de")) {
    return {
      start: "Suche starten",
      emptyHint: "Suche nach einem Produkt oder einer Kategorie.",
      recent: "Letzte Suchanfragen",
      suggestions: "Vorschläge",
      categories: "Empfohlene Kategorien",
      voiceUnsupported: "Sprachsuche wird von diesem Browser nicht unterstützt",
      voice: "Sprachsuche",
      close: "Schließen",
      bestDeals: "beste Angebote",
      bestSellers: "Bestseller",
      newArrivals: "Neuheiten",
    };
  }
  if (value.startsWith("fr")) {
    return {
      start: "Commencer la recherche",
      emptyHint: "Recherchez un produit ou une catégorie.",
      recent: "Recherches récentes",
      suggestions: "Suggestions",
      categories: "Catégories suggérées",
      voiceUnsupported: "La recherche vocale n'est pas prise en charge par ce navigateur",
      voice: "Recherche vocale",
      close: "Fermer",
      bestDeals: "meilleures offres",
      bestSellers: "meilleures ventes",
      newArrivals: "nouveautés",
    };
  }
  if (value.startsWith("it")) {
    return {
      start: "Inizia la ricerca",
      emptyHint: "Cerca un prodotto o una categoria.",
      recent: "Ricerche recenti",
      suggestions: "Suggerimenti",
      categories: "Categorie suggerite",
      voiceUnsupported: "La ricerca vocale non è supportata da questo browser",
      voice: "Ricerca vocale",
      close: "Chiudi",
      bestDeals: "migliori offerte",
      bestSellers: "più venduti",
      newArrivals: "nuovi arrivi",
    };
  }
  if (value.startsWith("zh")) {
    return {
      start: "开始搜索",
      emptyHint: "输入商品或分类名称即可开始搜索。",
      recent: "最近搜索",
      suggestions: "搜索建议",
      categories: "推荐分类",
      voiceUnsupported: "当前浏览器不支持语音搜索",
      voice: "语音搜索",
      close: "关闭",
      bestDeals: "精选优惠",
      bestSellers: "热销商品",
      newArrivals: "新品",
    };
  }
  if (value.startsWith("ja")) {
    return {
      start: "検索を始める",
      emptyHint: "商品名またはカテゴリーを入力してください。",
      recent: "最近の検索",
      suggestions: "候補",
      categories: "おすすめカテゴリー",
      voiceUnsupported: "このブラウザは音声検索に対応していません",
      voice: "音声検索",
      close: "閉じる",
      bestDeals: "おすすめオファー",
      bestSellers: "ベストセラー",
      newArrivals: "新着",
    };
  }
  if (value.startsWith("ms")) {
    return {
      start: "Mula mencari",
      emptyHint: "Taip nama produk atau kategori yang anda cari.",
      recent: "Carian terkini",
      suggestions: "Cadangan",
      categories: "Kategori dicadangkan",
      voiceUnsupported: "Carian suara tidak disokong oleh pelayar ini",
      voice: "Carian suara",
      close: "Tutup",
      bestDeals: "tawaran terbaik",
      bestSellers: "terlaris",
      newArrivals: "produk baharu",
    };
  }
  return {
    start: "Start searching",
    emptyHint: "Type the name of a product or category you're looking for.",
    recent: "Recent searches",
    suggestions: "Suggestions",
    categories: "Suggested categories",
    voiceUnsupported: "Voice search is not supported in this browser",
    voice: "Voice search",
    close: "Close",
    bestDeals: "best deals",
    bestSellers: "best sellers",
    newArrivals: "new arrivals",
  };
}

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: () => void;
  onerror: () => void;
  onend: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  start: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, locale, dir } = useLanguage();
  const copy = getMarketExperience(locale);
  const ui = getSearchUi(locale);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);

  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      setRecent(raw ? JSON.parse(raw) : []);
    } catch {
      setRecent([]);
    }
    let active = true;
    getNavCategories()
      .then((rows) => {
        if (active) setCategories(rows);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    document.body.style.overflow = "hidden";
    return () => {
      active = false;
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const commit = (term: string) => {
    const q = term.trim();
    if (!q) return;
    const next = [q, ...recent.filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(
      0,
      MAX_RECENT,
    );
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* storage is optional */
    }
    setRecent(next);
    onClose();
    navigate({ to: "/search" });
  };

  const startVoice = () => {
    if (typeof window === "undefined") return;
    const browserWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition =
      browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info(ui.voiceUnsupported);
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = locale || (lang === "ar" ? "ar-SA" : "en-GB");
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => setListening(true);
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.onresult = (event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => {
        const text = event.results[0][0].transcript;
        setQuery(text);
        setListening(false);
      };
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const suggestions = query
    ? [
        `${query} — ${ui.bestDeals}`,
        `${query} — ${ui.bestSellers}`,
        `${query} — ${ui.newArrivals}`,
      ]
    : [];

  const hasContent = recent.length > 0 || categories.length > 0 || query.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.search")}
        >
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="mx-auto mt-3 max-h-[92vh] w-[min(100%-1rem,720px)] overflow-hidden rounded-2xl glass-strong sm:mt-10"
            dir={dir}
          >
            <form
              onSubmit={(event) => {
                event.preventDefault();
                commit(query);
              }}
              className="relative flex items-center border-b border-hairline"
            >
              <Search className="pointer-events-none absolute start-4 h-4 w-4 text-muted-foreground" />
              <input
                ref={inputRef}
                suppressHydrationWarning
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`${copy.searchPrefix} ${copy.searchTerms[0]}`}
                className="h-14 w-full bg-transparent ps-12 pe-24 text-sm outline-none sm:text-base"
                aria-label={t("nav.search")}
              />
              <div className="absolute end-2 flex items-center gap-1">
                <motion.button
                  type="button"
                  onClick={startVoice}
                  whileTap={{ scale: 0.9 }}
                  aria-label={ui.voice}
                  className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
                    listening
                      ? "bg-conversion text-conversion-foreground"
                      : "text-muted-foreground hover:bg-surface"
                  }`}
                >
                  <Mic className="h-4 w-4" />
                  {listening && (
                    <motion.span
                      className="absolute h-9 w-9 rounded-full border-2 border-conversion"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    />
                  )}
                </motion.button>
                <button
                  type="button"
                  onClick={onClose}
                  className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-surface"
                  aria-label={ui.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="grid max-h-[70vh] grid-cols-1 gap-6 overflow-y-auto p-5 sm:grid-cols-2">
              {!hasContent && (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center sm:col-span-2">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand"
                  >
                    <Search className="h-6 w-6" />
                  </motion.div>
                  <p className="mt-3 font-display text-base font-bold">{ui.start}</p>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground">{ui.emptyHint}</p>
                </div>
              )}

              {recent.length > 0 && (
                <Section title={ui.recent} icon={Clock}>
                  <Chips items={recent} onPick={commit} />
                </Section>
              )}

              {query && (
                <Section title={ui.suggestions} icon={Sparkles}>
                  <ul className="space-y-1.5 text-sm">
                    {suggestions.map((suggestion) => (
                      <li key={suggestion}>
                        <button
                          onClick={() => commit(suggestion)}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start transition-colors hover:bg-surface"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-brand" />
                          <span>{suggestion}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {categories.length > 0 && (
                <Section title={ui.categories} icon={LayoutGrid}>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => {
                          onClose();
                          navigate({
                            to: "/catalog/$category",
                            params: { category: category.slug },
                          });
                        }}
                        className="rounded-full border border-hairline px-3 py-1.5 text-xs font-medium transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
                      >
                        {lang === "ar" ? category.name_ar : category.name_en}
                      </button>
                    ))}
                  </div>
                </Section>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-brand" />
        {title}
      </div>
      {children}
    </div>
  );
}

function Chips({ items, onPick }: { items: string[]; onPick: (value: string) => void }) {
  if (items.length === 0) return <p className="text-xs text-muted-foreground">—</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <button
          key={item}
          onClick={() => onPick(item)}
          className="rounded-full border border-hairline px-3 py-1.5 text-xs font-medium transition-colors hover:border-brand/40 hover:bg-surface"
        >
          {item}
        </button>
      ))}
    </div>
  );
}
