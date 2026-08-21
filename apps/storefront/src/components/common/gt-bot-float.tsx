import { Link } from "@tanstack/react-router";
import { LockKeyhole, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useLanguage } from "@/hooks/use-language";

export function GTBotFloat() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const arabic = locale.startsWith("ar");

  useEffect(() => {
    if (!open) return;

    let active = true;
    let unsubscribe: (() => void) | undefined;
    setAuthReady(false);

    // Keep the Supabase client and auth runtime out of the initial storefront
    // bundle. Authentication is relevant only after the user explicitly opens
    // GT BOT, so load it on demand and fail closed to the guest state.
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
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+76px)] start-4 z-[60] sm:bottom-6 sm:start-6"
    >
      {open && (
        <section
          id="gt-bot-storefront-dialog"
          role="dialog"
          aria-modal="false"
          aria-labelledby="gt-bot-storefront-title"
          className="absolute bottom-[calc(100%+12px)] start-0 w-[min(370px,calc(100vw-32px))] overflow-hidden rounded-[28px] border border-brand/15 bg-background shadow-[0_28px_90px_-30px_rgba(17,70,180,0.48)]"
        >
          <header className="relative flex items-center justify-between gap-3 overflow-hidden border-b border-pink-200/60 bg-[linear-gradient(135deg,rgba(250,253,255,.98),rgba(255,244,250,.98))] px-4 py-3.5">
            <div className="pointer-events-none absolute -end-10 -top-12 h-28 w-28 rounded-full bg-pink-300/20 blur-2xl" />
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-white shadow-[0_7px_24px_-12px_rgba(242,70,142,.65)]">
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
                <strong
                  id="gt-bot-storefront-title"
                  className="block text-sm font-black text-pink-600"
                >
                  Hana AI
                </strong>
                <span className="block truncate text-[11px] font-bold text-foreground/65">
                  {arabic ? "مساعدتك الذكية من GARHY TECH" : "Your GARHY TECH smart assistant"}
                </span>
                <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-brand/70">
                  GT BOT · COMMERCE SCOPE
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={arabic ? "إغلاق GT BOT" : "Close GT BOT"}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hairline bg-white/80 text-foreground/60 transition-colors hover:border-pink-200 hover:text-pink-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/60"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div className="space-y-4 p-4" dir={arabic ? "rtl" : "ltr"}>
            <div className="rounded-2xl border border-brand/15 bg-brand/5 p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                  <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold">
                    {!authReady
                      ? arabic
                        ? "جاري التحقق من الحساب"
                        : "Checking account"
                      : authenticated
                        ? arabic
                          ? "أنت مسجل الدخول"
                          : "You are signed in"
                        : arabic
                          ? "GT BOT متاح للأعضاء فقط"
                          : "GT BOT is for members only"}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    {!authReady
                      ? arabic
                        ? "لحظة واحدة للتحقق من جلسة GT Marketplace."
                        : "Checking your GT Marketplace session."
                      : authenticated
                        ? arabic
                          ? "واجهة GT BOT جاهزة، لكن هذه المعاينة المعزولة لا ترسل طلبات AI حتى يتم توصيل WordPress origin المحمي."
                          : "The GT BOT interface is ready, but this isolated preview does not send AI requests until the protected WordPress origin is connected."
                        : arabic
                          ? "سجّل الدخول أو أنشئ حسابًا لاستخدام مساعد GARHY TECH. الزائر لا يستهلك أي رصيد AI."
                          : "Sign in or create an account to use the GARHY TECH assistant. Guests never consume AI credits."}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs leading-6 text-muted-foreground">
              {arabic
                ? "نطاق GT BOT مخصص للمتجر والمنتجات والأسعار والتوفر والطلبات والسياسات والدعم فقط."
                : "GT BOT is limited to the store, products, pricing, availability, orders, policies and support."}
            </p>

            <div className="grid grid-cols-3 gap-2">
              <Link
                to="/search"
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface px-2 text-center text-[11px] font-bold transition-colors hover:border-brand/30 hover:bg-brand/5"
              >
                <Search className="h-4 w-4 text-brand" aria-hidden="true" />
                {arabic ? "البحث" : "Search"}
              </Link>
              <Link
                to="/cart"
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface px-2 text-center text-[11px] font-bold transition-colors hover:border-brand/30 hover:bg-brand/5"
              >
                <ShoppingBag className="h-4 w-4 text-brand" aria-hidden="true" />
                {arabic ? "السلة" : "Cart"}
              </Link>
              <Link
                to="/account"
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface px-2 text-center text-[11px] font-bold transition-colors hover:border-brand/30 hover:bg-brand/5"
              >
                <UserRound className="h-4 w-4 text-brand" aria-hidden="true" />
                {arabic ? "حسابي" : "Account"}
              </Link>
            </div>

            {authReady && !authenticated && (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white shadow-[0_10px_28px_-14px_rgba(22,91,255,.6)] transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                {arabic ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Create account"}
              </Link>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        aria-controls="gt-bot-storefront-dialog"
        aria-expanded={open}
        aria-label={arabic ? "فتح GT BOT" : "Open GT BOT"}
        onClick={() => setOpen((value) => !value)}
        className="group relative flex items-center gap-2 rounded-full border border-pink-200 bg-white/95 p-1.5 pe-3 text-foreground shadow-[0_14px_42px_-16px_rgba(226,62,132,.55)] backdrop-blur-md transition-all hover:scale-105 hover:border-pink-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/50"
      >
        <span className="relative h-11 w-11 overflow-hidden rounded-full border border-pink-200 bg-pink-50">
          <span
            className="absolute inset-0 animate-ping rounded-full bg-pink-300/10"
            aria-hidden="true"
          />
          <img
            src="/assets/hana-ai.webp"
            alt=""
            width={512}
            height={512}
            className="relative h-full w-full object-contain"
            loading="eager"
            decoding="async"
          />
        </span>
        <span className="hidden text-start sm:block">
          <strong className="block text-xs font-black text-pink-600">Hana AI</strong>
          <span className="block text-[10px] font-semibold text-muted-foreground">
            {arabic ? "مساعدتك الذكية" : "Smart assistant"}
          </span>
        </span>
      </button>
    </div>
  );
}
