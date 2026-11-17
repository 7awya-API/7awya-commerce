import { Link } from "@tanstack/react-router";
import { LockKeyhole, MessageCircle, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/hooks/use-language";
import { PRIMARY_WHATSAPP } from "@/lib/contact-directory";
import { HANA_OPEN_EVENT } from "@/lib/hana-panel";

const SUPPORT_MESSAGE =
  "مرحبًا SUPER Store، أريد المساعدة في منتج أو طلب أو خدمة متاحة في SUPER Store.";

/**
 * Global HANA Market panel with no standalone launcher. Mobile and desktop
 * navigation own the intentional entry controls and open this non-modal dialog
 * by event.
 */
export function GTBotPanel() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const arabic = locale.startsWith("ar");
  const whatsappHref = `https://wa.me/${PRIMARY_WHATSAPP}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`;

  useEffect(() => {
    const handleOpen = () => {
      restoreFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    };
    window.addEventListener(HANA_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(HANA_OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      restoreFocusRef.current?.focus();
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

  if (!open) return null;

  return (
    <section
      id="gt-bot-storefront-dialog"
      role="dialog"
      aria-modal="false"
      aria-labelledby="gt-bot-storefront-title"
      data-gt-bot-panel
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+82px)] z-[70] max-h-[min(620px,calc(100dvh-110px))] overflow-y-auto rounded-2xl border border-neutral-200 bg-white text-neutral-950 shadow-[0_24px_70px_-24px_rgba(0,0,0,.35)] md:inset-x-auto md:bottom-6 md:end-6 md:w-[360px]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-neutral-100 px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-pink-50">
            <img
              src="/assets/hana-ai.webp"
              alt=""
              width={320}
              height={320}
              className="h-full w-full object-contain"
              decoding="async"
            />
          </span>
          <div className="min-w-0">
            <strong id="gt-bot-storefront-title" className="block text-sm font-black">
              HANA Market
            </strong>
            <span className="block truncate text-[10px] font-semibold text-neutral-500">
              {arabic ? "مساعدتك الذكية في SUPER Store" : "SUPER Store smart assistant"}
            </span>
          </div>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={() => setOpen(false)}
          aria-label={arabic ? "إغلاق HANA Market" : "Close HANA Market"}
          className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100 text-neutral-600 transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </header>

      <div className="space-y-3 p-3.5" dir={arabic ? "rtl" : "ltr"}>
        <div className="rounded-xl bg-blue-50 p-3">
          <div className="flex items-start gap-2.5">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#1769e0]" aria-hidden />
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
                      ? "الدردشة الذكية للأعضاء"
                      : "Smart chat is for members"}
              </p>
              <p className="mt-1 text-[10px] leading-5 text-neutral-600">
                {authenticated
                  ? arabic
                    ? "نطاق المساعدة يقتصر على المنتجات والأسعار والتوفر والسلة والطلبات والحساب وسياسات المتجر."
                    : "Help is limited to products, prices, availability, cart, orders, account and store policies."
                  : arabic
                    ? "يمكنك استخدام التواصل السريع الآن، أو تسجيل الدخول لاستخدام HANA Market دون استهلاك أي رصيد للزائر."
                    : "Use quick contact now, or sign in to use HANA Market. Guests consume no AI credits."}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          <Link
            to="/search"
            onClick={() => setOpen(false)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold transition-[transform,background-color] hover:bg-blue-50 active:scale-95"
          >
            <Search className="h-4 w-4 text-[#1769e0]" aria-hidden />
            {arabic ? "البحث" : "Search"}
          </Link>
          <Link
            to="/cart"
            onClick={() => setOpen(false)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold transition-[transform,background-color] hover:bg-blue-50 active:scale-95"
          >
            <ShoppingBag className="h-4 w-4 text-[#1769e0]" aria-hidden />
            {arabic ? "السلة" : "Cart"}
          </Link>
          <Link
            to="/account"
            onClick={() => setOpen(false)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold transition-[transform,background-color] hover:bg-blue-50 active:scale-95"
          >
            <UserRound className="h-4 w-4 text-[#1769e0]" aria-hidden />
            {arabic ? "حسابي" : "Account"}
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            data-gt-bot-whatsapp
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-[#e9fbef] px-1 text-center text-[9px] font-bold text-[#107c41] transition-transform active:scale-95"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            {arabic ? "تواصل سريع" : "Quick contact"}
          </a>
        </div>

        {authReady && !authenticated ? (
          <Link
            to="/auth"
            onClick={() => setOpen(false)}
            className="flex min-h-10 w-full items-center justify-center rounded-lg bg-[#1769e0] px-4 text-[11px] font-black text-white transition-transform active:scale-[.985]"
          >
            {arabic ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Create account"}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
