import { Link } from "@tanstack/react-router";
import { LockKeyhole, MessageCircle, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useLanguage } from "@/hooks/use-language";

const OMAN_WHATSAPP = "96872805156";
const SUPPORT_MESSAGE =
  "مرحبًا GARHY TECH، أريد المساعدة في منتج أو طلب أو خدمة متاحة في GT Marketplace.";

export function GTBotFloat() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const arabic = locale.startsWith("ar");
  const whatsappHref = `https://wa.me/${OMAN_WHATSAPP}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`;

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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div
      data-gt-bot-float
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+78px)] end-3 z-[60] sm:bottom-6 sm:end-6"
    >
      {open ? (
        <section
          id="gt-bot-storefront-dialog"
          role="dialog"
          aria-modal="false"
          aria-label="GT BOT"
          className="absolute bottom-[calc(100%+10px)] end-0 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-950 shadow-[0_24px_70px_-24px_rgba(0,0,0,.35)]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-neutral-100 px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-pink-50">
                <img
                  src="/assets/hana-ai.webp"
                  alt="Hana AI"
                  width={512}
                  height={512}
                  className="h-full w-full object-contain"
                  loading="eager"
                  decoding="async"
                />
              </span>
              <div className="min-w-0">
                <strong className="block text-sm font-black">Hana AI</strong>
                <span className="block truncate text-[10px] font-semibold text-neutral-500">
                  {arabic ? "مساعدتك الذكية من GARHY TECH" : "GARHY TECH smart assistant"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={arabic ? "إغلاق GT BOT" : "Close GT BOT"}
              className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-neutral-600"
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
                        ? "يمكنك استخدام التواصل السريع الآن، أو تسجيل الدخول لاستخدام GT BOT دون استهلاك أي رصيد للزائر."
                        : "Use quick contact now, or sign in to use GT BOT. Guests consume no AI credits."}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <Link
                to="/search"
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold"
              >
                <Search className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {arabic ? "البحث" : "Search"}
              </Link>
              <Link
                to="/cart"
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold"
              >
                <ShoppingBag className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {arabic ? "السلة" : "Cart"}
              </Link>
              <Link
                to="/account"
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold"
              >
                <UserRound className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {arabic ? "حسابي" : "Account"}
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-gt-bot-whatsapp
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-[#e9fbef] px-1 text-center text-[9px] font-bold text-[#107c41]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                {arabic ? "تواصل سريع" : "Quick contact"}
              </a>
            </div>

            {authReady && !authenticated ? (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="flex min-h-10 w-full items-center justify-center rounded-lg bg-[#1769e0] px-4 text-[11px] font-black text-white"
              >
                {arabic ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Create account"}
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}

      <button
        type="button"
        aria-controls="gt-bot-storefront-dialog"
        aria-expanded={open}
        aria-label={arabic ? "فتح GT BOT" : "Open GT BOT"}
        onClick={() => setOpen((value) => !value)}
        className="flex h-12 items-center gap-2 rounded-full border border-neutral-200 bg-white px-1.5 pe-3 text-neutral-950 shadow-[0_10px_28px_-14px_rgba(0,0,0,.45)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-16px_rgba(0,0,0,.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
      >
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-pink-50">
          <img
            src="/assets/hana-ai.webp"
            alt=""
            width={512}
            height={512}
            className="h-full w-full object-contain"
            loading="eager"
            decoding="async"
          />
        </span>
        <span className="text-start leading-tight">
          <strong className="block text-[10px] font-black">Hana AI</strong>
          <span className="block text-[8px] font-semibold text-neutral-500">
            {arabic ? "اسأل Hana" : "Ask Hana"}
          </span>
        </span>
      </button>
    </div>
  );
}
