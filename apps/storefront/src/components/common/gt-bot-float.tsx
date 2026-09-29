import { Link, useRouterState } from "@tanstack/react-router";
import {
  LockKeyhole,
  MessageCircle,
  PackageCheck,
  Scale,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  UserRound,
  X,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useLanguage } from "@/hooks/use-language";
import { HANA_OPEN_EVENT } from "@/lib/hana-panel";

const HanaConversation = lazy(() =>
  import("@/components/common/hana-conversation").then((module) => ({
    default: module.HanaConversation,
  })),
);
type MotionState =
  | "entering"
  | "idle"
  | "opening"
  | "hiding"
  | "peeking"
  | "returning"
  | "thinking"
  | "success"
  | "error";

/**
 * HANA is a full-body storefront assistant, not a circular chat badge.
 * The launcher stays intentionally lightweight and opens the existing
 * store-scoped, non-modal assistant panel.
 */
export function GTBotPanel() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [motion, setMotion] = useState<MotionState>("idle");
  const [greeting, setGreeting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [enabled] = useState(
    () => import.meta.env.VITE_HANA_ASSISTANT_ENABLED !== "false",
  );
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const delivery =
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname.startsWith("/account/orders");
  const asset =
    motion === "success"
      ? "celebration"
      : open || motion === "thinking" || motion === "error"
        ? "tech"
        : delivery
          ? "delivery"
          : "default";
  const actionRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusFrameRef = useRef<number | null>(null);
  const mountedRef = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const arabic = locale.startsWith("ar");

  const openPanel = useCallback(() => {
    if (open || openingRef.current !== null) return;
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : launcherRef.current;
    setMotion("opening");
    if (actionRef.current) clearTimeout(actionRef.current);
    openingRef.current = setTimeout(
      () => {
        openingRef.current = null;
        setOpen(true);
        setMotion("idle");
      },
      reduced ? 0 : 180,
    );
  }, [open, reduced]);

  const closePanel = () => setOpen(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (openingRef.current !== null) clearTimeout(openingRef.current);
      if (focusFrameRef.current !== null)
        window.cancelAnimationFrame(focusFrameRef.current);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    let firstAppearance = false;
    try {
      firstAppearance = !sessionStorage.getItem("hana-entered");
      if (firstAppearance) sessionStorage.setItem("hana-entered", "1");
    } catch {
      // Private browsing may disable session storage.
    }
    if (firstAppearance) setGreeting(true);
    const greetingTimer = setTimeout(() => setGreeting(false), 4500);
    if (!media.matches && firstAppearance) {
      setMotion("entering");
      const timer = setTimeout(
        () =>
          setMotion((current) => (current === "entering" ? "idle" : current)),
        820,
      );
      return () => {
        media.removeEventListener("change", update);
        clearTimeout(timer);
        clearTimeout(greetingTimer);
      };
    }
    return () => {
      media.removeEventListener("change", update);
      clearTimeout(greetingTimer);
    };
  }, []);

  useEffect(() => {
    if (reduced || open) return;
    let lastFrame = 0;
    let lastPeek = performance.now();
    let peekUntil = 0;
    let quietTimer: ReturnType<typeof setTimeout> | undefined;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (document.hidden || openingRef.current !== null) return;
      const now = performance.now();
      if (quietTimer) clearTimeout(quietTimer);
      if (idleTimer) clearTimeout(idleTimer);
      if (now - lastPeek >= 5_000) {
        lastPeek = now;
        peekUntil = now + 280;
        setMotion("peeking");
      } else if (now - lastFrame > 90 && now >= peekUntil) {
        setMotion("hiding");
      }
      lastFrame = now;
      quietTimer = setTimeout(() => {
        setMotion("returning");
        idleTimer = setTimeout(() => setMotion("idle"), 600);
      }, 650);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (quietTimer) clearTimeout(quietTimer);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, [open, reduced]);

  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    const onAdded = () => {
      if (open || reduced || openingRef.current !== null) return;
      setMotion("success");
      if (actionRef.current) clearTimeout(actionRef.current);
      actionRef.current = setTimeout(() => setMotion("idle"), 850);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("gt:cart-item-added", onAdded);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("gt:cart-item-added", onAdded);
      if (actionRef.current) clearTimeout(actionRef.current);
    };
  }, [open, reduced]);

  useEffect(() => {
    const handleOpen = () => openPanel();
    window.addEventListener(HANA_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(HANA_OPEN_EVENT, handleOpen);
  }, [openPanel]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closePanel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      // The launcher remounts after closing, so restore focus after React commits.
      if (!mountedRef.current) return;
      const previous = restoreFocusRef.current;
      focusFrameRef.current = window.requestAnimationFrame(() => {
        focusFrameRef.current = null;
        const launcher = document.querySelector<HTMLButtonElement>(
          "[data-gt-bot-float]",
        );
        if (!launcher) return;
        (previous?.isConnected ? previous : launcher).focus();
      });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    setAuthReady(false);

    void import("@/integrations/supabase/client")
      .then(({ isSupabaseConfigured, supabase }) => {
        if (!active) return;
        if (!isSupabaseConfigured()) {
          setAuthenticated(false);
          setAuthReady(true);
          return;
        }

        void supabase.auth
          .getSession()
          .then(({ data }) => {
            if (!active) return;
            setAuthenticated(Boolean(data.session));
            setAuthReady(true);
          })
          .catch(() => {
            if (!active) return;
            setAuthenticated(false);
            setAuthReady(true);
          });

        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          setAuthenticated(Boolean(session));
          setAuthReady(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
        setAuthReady(true);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [open]);

  if (!enabled) return null;
  return (
    <>
      {!open ? (
        <button
          ref={launcherRef}
          type="button"
          onClick={openPanel}
          aria-haspopup="dialog"
          aria-expanded={false}
          aria-controls="gt-bot-storefront-dialog"
          aria-label={
            arabic
              ? "فتح HANA — مساعدتك الذكية"
              : "Open HANA — your smart assistant"
          }
          data-gt-bot-float
          data-hana-fullbody-float
          data-hana-motion={motion}
          data-hana-visible={visible}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+76px)] end-2 z-[65] flex min-h-11 min-w-11 items-end justify-end bg-transparent p-0 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/45 focus-visible:ring-offset-2 md:bottom-5 md:end-5"
        >
          {greeting || motion === "success" ? (
            <span
              data-hana-speech-bubble
              className="absolute end-[72px] top-3 hidden whitespace-nowrap rounded-2xl rounded-ee-sm border border-blue-100 bg-white px-3 py-2 text-[11px] font-black text-[#0b2f6b] shadow-[0_14px_36px_-22px_rgba(23,105,224,.75)] min-[360px]:block md:end-[108px] md:top-6 md:text-xs"
            >
              {motion === "success"
                ? arabic
                  ? "تمت الإضافة للسلة"
                  : "Added to cart"
                : arabic
                  ? "أقدر أساعدك؟"
                  : "Can I help?"}
            </span>
          ) : null}
          <img
            src={`/assets/hana-states/${asset}.webp`}
            alt=""
            width={384}
            height={384}
            loading="lazy"
            decoding="async"
            data-hana-figure
            className="pointer-events-none h-auto w-[96px] select-none drop-shadow-[0_14px_18px_rgba(17,50,102,.20)] min-[390px]:w-[112px] md:w-[148px]"
          />
        </button>
      ) : null}

      {open ? (
        <section
          id="gt-bot-storefront-dialog"
          role="dialog"
          aria-modal="false"
          aria-labelledby="gt-bot-storefront-title"
          data-gt-bot-panel
          data-hana-visible={visible}
          data-hana-motion={motion}
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+78px)] z-[70] max-h-[min(690px,calc(100dvh-104px))] overflow-y-auto rounded-[26px] border border-blue-100 bg-white text-neutral-950 shadow-[0_30px_90px_-30px_rgba(4,31,78,.48)] md:inset-x-auto md:bottom-5 md:end-5 md:w-[410px]"
        >
          <header
            className="relative min-h-[178px] overflow-hidden border-b border-blue-100 bg-[radial-gradient(circle_at_80%_16%,rgba(57,151,255,.20),transparent_34%),linear-gradient(145deg,#ffffff_0%,#f5f9ff_62%,#edf5ff_100%)] px-4 py-4"
            data-hana-panel-hero
          >
            <div className="relative z-10 max-w-[64%]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-white/90 px-2.5 py-1 text-[9px] font-black text-[#1769e0] shadow-sm">
                <Sparkles className="h-3 w-3" aria-hidden />
                GARHY Market
              </div>
              <strong
                id="gt-bot-storefront-title"
                className="mt-3 block text-[28px] font-black leading-none tracking-[-.035em] text-[#145dcc]"
              >
                HANA
              </strong>
              <p className="mt-2 text-[11px] font-bold leading-5 text-neutral-700">
                {arabic
                  ? "مساعدتك الذكية للبحث والمقارنة والطلبات داخل المتجر."
                  : "Your smart helper for search, comparison and orders inside the store."}
              </p>
            </div>

            <img
              src="/assets/hana-states/tech.webp"
              alt=""
              width={384}
              height={384}
              decoding="async"
              data-hana-panel-figure
              className="pointer-events-none absolute -bottom-7 end-0 h-[190px] w-[190px] object-contain drop-shadow-[0_16px_24px_rgba(17,50,102,.18)]"
            />

            <button
              ref={closeRef}
              type="button"
              onClick={closePanel}
              aria-label={arabic ? "إغلاق HANA" : "Close HANA"}
              className="absolute end-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/70 bg-white/90 text-neutral-600 shadow-sm transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </header>

          <div className="space-y-3 p-3.5" dir={arabic ? "rtl" : "ltr"}>
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3">
              <div className="flex items-start gap-2.5">
                <LockKeyhole
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1769e0]"
                  aria-hidden
                />
                <div>
                  <p className="text-[12px] font-black">
                    {!authReady
                      ? arabic
                        ? "جاري التحقق من الحساب"
                        : "Checking account"
                      : authenticated
                        ? arabic
                          ? "جاهزة لمساعدتك داخل المتجر"
                          : "Ready to help inside the store"
                        : arabic
                          ? "البحث والمقارنة للزوار"
                          : "Guest product search and comparison"}
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-neutral-600">
                    {authenticated
                      ? arabic
                        ? "HANA تستخدم بيانات المتجر المنشورة فقط للمنتجات والأسعار والتوفر والسلة والطلبات والحساب."
                        : "HANA uses published store data only for products, prices, availability, cart, orders and account."
                      : arabic
                        ? "اسأل عن المنتجات والأسعار المنشورة دون تسجيل. سجّل الدخول لخدمات الحساب والمحادثة الذكية."
                        : "Ask about published products and prices without signing in. Sign in for account help and AI chat."}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2" data-hana-quick-actions>
              <Link
                to="/search"
                search={{ q: "" }}
                onClick={closePanel}
                className="flex min-h-12 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 text-[10px] font-black shadow-sm transition-[transform,border-color,background-color] hover:border-blue-200 hover:bg-blue-50 active:scale-[.98]"
              >
                <Search
                  className="h-4 w-4 shrink-0 text-[#1769e0]"
                  aria-hidden
                />
                {arabic ? "ابحثي لي عن منتج" : "Find a product"}
              </Link>
              {authenticated ? (
                <Link
                  to="/hana"
                  onClick={closePanel}
                  className="flex min-h-12 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 text-[10px] font-black shadow-sm transition-[transform,border-color,background-color] hover:border-blue-200 hover:bg-blue-50 active:scale-[.98]"
                >
                  <Scale
                    className="h-4 w-4 shrink-0 text-[#1769e0]"
                    aria-hidden
                  />
                  {arabic ? "قارني بين منتجين" : "Compare products"}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("hana-panel-input")?.focus()
                  }
                  className="flex min-h-12 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 text-[10px] font-black shadow-sm transition-[transform,border-color,background-color] hover:border-blue-200 hover:bg-blue-50 active:scale-[.98]"
                >
                  <Scale
                    className="h-4 w-4 shrink-0 text-[#1769e0]"
                    aria-hidden
                  />
                  {arabic ? "قارني بين منتجين" : "Compare products"}
                </button>
              )}
              <Link
                to="/account/orders"
                onClick={closePanel}
                className="flex min-h-12 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 text-[10px] font-black shadow-sm transition-[transform,border-color,background-color] hover:border-blue-200 hover:bg-blue-50 active:scale-[.98]"
              >
                <PackageCheck
                  className="h-4 w-4 shrink-0 text-[#1769e0]"
                  aria-hidden
                />
                {arabic ? "أين طلبي؟" : "Where is my order?"}
              </Link>
              <Link
                to="/catalog"
                onClick={closePanel}
                className="flex min-h-12 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 text-[10px] font-black shadow-sm transition-[transform,border-color,background-color] hover:border-blue-200 hover:bg-blue-50 active:scale-[.98]"
              >
                <Tag className="h-4 w-4 shrink-0 text-[#1769e0]" aria-hidden />
                {arabic ? "العروض والمنتجات" : "Offers & products"}
              </Link>
            </div>

            <div
              className={`grid gap-2 ${authenticated ? "grid-cols-3" : "grid-cols-2"}`}
            >
              <Link
                to="/cart"
                onClick={closePanel}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-neutral-50 px-2 text-[9px] font-bold"
              >
                <ShoppingBag
                  className="h-3.5 w-3.5 text-[#1769e0]"
                  aria-hidden
                />
                {arabic ? "السلة" : "Cart"}
              </Link>
              <Link
                to="/account"
                onClick={closePanel}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-neutral-50 px-2 text-[9px] font-bold"
              >
                <UserRound className="h-3.5 w-3.5 text-[#1769e0]" aria-hidden />
                {arabic ? "حسابي" : "Account"}
              </Link>
              {authenticated ? (
                <Link
                  to="/contact"
                  onClick={closePanel}
                  data-gt-bot-contact
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#eef5ff] px-2 text-[9px] font-bold text-[#1769e0]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                  {arabic ? "التواصل" : "Contact"}
                </Link>
              ) : null}
            </div>

            <Link
              to={authenticated ? "/hana" : "/auth"}
              onClick={closePanel}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#1769e0] px-4 text-[11px] font-black text-white shadow-[0_12px_28px_-16px_rgba(23,105,224,.75)] transition-transform active:scale-[.985]"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              {authenticated
                ? arabic
                  ? "ابدئي المحادثة مع HANA"
                  : "Chat with HANA"
                : arabic
                  ? "تسجيل الدخول / إنشاء حساب"
                  : "Sign in / Create account"}
            </Link>
          </div>
          {authReady ? (
            <Suspense
              fallback={
                <p role="status" className="p-3 text-xs">
                  {arabic ? "جاري تحميل المحادثة…" : "Loading chat…"}
                </p>
              }
            >
              <HanaConversation
                key={`${locale}:${authenticated}`}
                arabic={arabic}
                authenticated={authenticated}
                onActivity={(activity) => setMotion(activity)}
              />
            </Suspense>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
