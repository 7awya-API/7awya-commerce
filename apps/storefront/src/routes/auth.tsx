import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  Facebook,
  Instagram,
  KeyRound,
  Linkedin,
  Loader2,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/common/logo";
import { LanguageToggle } from "@/components/common/language-toggle";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  validateSearch: (search): { next?: string } => ({
    next: typeof search.next === "string" ? safeAuthDestination(search.next) : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign in — GARHY Market" }] }),
  component: AuthPage,
});

const EMAIL_OTP_PENDING_KEY = "gt.auth.email-otp.pending.v1";
const OTP_RESEND_SECONDS = 60;

function safeAuthDestination(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return "/account";
  }
  if (
    Array.from(value).some(
      (char) => char === "\\" || char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127,
    )
  )
    return "/account";
  try {
    const base = "https://garhy.invalid";
    const url = new URL(value, base);
    if (
      url.origin !== base ||
      ["/auth", "/forgot-password", "/reset-password"].includes(url.pathname)
    ) {
      return "/account";
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return "/account";
  }
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function AuthTabs({ idPrefix = "" }: { idPrefix?: string }) {
  const { t } = useLanguage();
  return (
    <Tabs defaultValue="email" className="[&_button]:min-h-11 [&_input]:min-h-11">
      <TabsList className="grid h-auto w-full grid-cols-2">
        <TabsTrigger value="email">
          <Mail className="me-2 h-3.5 w-3.5" />
          {t("auth.tabEmail")}
        </TabsTrigger>
        <TabsTrigger value="register">
          <UserPlus className="me-2 h-3.5 w-3.5" />
          {t("auth.tabRegister")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="email" className="mt-6">
        <EmailSignIn idPrefix={idPrefix} />
      </TabsContent>
      <TabsContent value="register" className="mt-6">
        <Register idPrefix={idPrefix} />
      </TabsContent>
    </Tabs>
  );
}

function AuthPage() {
  const { t, lang, setLang } = useLanguage();
  const requestedNext = Route.useSearch().next;
  const next = safeAuthDestination(requestedNext);
  const [mobileAuthOpen, setMobileAuthOpen] = useState(false);
  const mobileAuthTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileAuthDialogRef = useRef<HTMLDivElement>(null);
  const mobileAuthCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // A denied protected route should expose sign-in immediately on phones.
    // Open after hydration so the server and first client render stay aligned.
    if (requestedNext && window.matchMedia("(max-width: 1023px)").matches) {
      setMobileAuthOpen(true);
    }
  }, [requestedNext]);

  useEffect(() => {
    let active = true;
    const complete = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.has("error")) return;
      const code = params.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          const { data } = await supabase.auth.getUser();
          if (!data.user) {
            window.location.replace(`/auth?error=oauth_failed&next=${encodeURIComponent(next)}`);
            return;
          }
        }
        window.history.replaceState(
          window.history.state,
          "",
          `/auth?next=${encodeURIComponent(next)}`,
        );
      }
      const { data, error } = await supabase.auth.getUser();
      if (active && !error && data.user) window.location.replace(next);
    };
    void complete().catch(() => {
      // Keep the sign-in form available during a transient provider error.
    });
    return () => {
      active = false;
    };
  }, [next]);

  useEffect(() => {
    const handlePopState = () => setMobileAuthOpen(false);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!mobileAuthOpen) return;
    const mobileAuthTrigger = mobileAuthTriggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => mobileAuthCloseRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (window.history.state?.gtAuthOverlay === true) window.history.back();
        else setMobileAuthOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        mobileAuthDialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => !element.hasAttribute("hidden"));
      if (!focusable.length) return;
      const first = focusable[0]!;
      const last = focusable.at(-1)!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      mobileAuthTrigger?.focus();
    };
  }, [mobileAuthOpen]);

  const openMobileAuth = () => {
    window.history.pushState(
      { ...window.history.state, gtAuthOverlay: true },
      "",
      window.location.href,
    );
    setMobileAuthOpen(true);
  };

  const closeMobileAuth = () => {
    if (window.history.state?.gtAuthOverlay === true) window.history.back();
    else setMobileAuthOpen(false);
  };

  return (
    <div className="min-h-screen">
      <div className="min-h-screen bg-[#f3f6fa] pb-24 lg:hidden" data-reference-account-guest>
        <section className="relative isolate overflow-hidden border-b border-blue-100 bg-[linear-gradient(145deg,#ffffff_0%,#eef5ff_55%,#f9fbff_100%)] px-4 pb-6 pt-5 text-center">
          <div
            className="pointer-events-none absolute -end-14 -top-20 h-48 w-48 rounded-full bg-[#1769e0]/12 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-20 -start-12 h-40 w-40 rounded-full bg-pink-300/12 blur-3xl"
            aria-hidden
          />

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="gt-metallic-ring mx-auto grid h-[112px] w-[112px] place-items-center overflow-hidden bg-white"
            >
              <img
                src="/assets/garhy-brand-emblem-v2.webp"
                alt="GARHY Market GT"
                width={256}
                height={256}
                loading="eager"
                decoding="async"
                data-primary-brand-image
                className="h-[94px] w-[94px] object-contain"
              />
            </motion.div>

            <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-blue-100 bg-white/90 px-2.5 py-1 text-[9px] font-black tracking-[.08em] text-[#1769e0] shadow-sm">
              <Sparkles className="h-3 w-3" aria-hidden />
              GARHY Market
            </span>

            <h1 className="mx-auto mt-3 max-w-[330px] text-[21px] font-black leading-[1.35] text-neutral-950">
              {lang === "ar"
                ? "حسابك هو مركز تجربتك في GARHY Market"
                : "Your GARHY Market experience starts here"}
            </h1>
            <p className="mx-auto mt-2 max-w-[315px] text-[10px] font-medium leading-5 text-neutral-600">
              {lang === "ar"
                ? "سجّل الدخول للوصول إلى طلباتك، المفضلة، العناوين وإعدادات حسابك من مكان واحد."
                : "Sign in to access orders, wishlist, addresses and account settings in one place."}
            </p>

            <div className="mt-4 flex items-center justify-center gap-2 text-[9px] font-bold text-neutral-700">
              <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 py-1.5 shadow-sm">
                <ShieldCheck className="h-3 w-3 text-[#1769e0]" aria-hidden />
                {lang === "ar" ? "حساب موحد" : "One account"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 py-1.5 shadow-sm">
                <Sparkles className="h-3 w-3 text-[#1769e0]" aria-hidden />
                Hana AI
              </span>
            </div>
          </div>
        </section>

        <div className="space-y-3 px-3 py-3">
          <motion.button
            ref={mobileAuthTriggerRef}
            type="button"
            onClick={openMobileAuth}
            whileTap={{ scale: 0.985 }}
            className="relative h-12 w-full overflow-hidden rounded-xl bg-[#1769e0] text-sm font-black text-white shadow-[0_14px_28px_-18px_rgba(23,105,224,.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35 focus-visible:ring-offset-2"
          >
            <span className="relative z-10">
              {lang === "ar" ? "تسجيل الدخول / إنشاء حساب" : "Login / Sign up"}
            </span>
          </motion.button>

          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_12px_28px_-26px_rgba(23,105,224,.65)]">
            <div className="flex min-h-14 items-center justify-between px-3.5">
              <div>
                <span className="block text-[11px] font-black text-neutral-800">
                  {lang === "ar" ? "اللغة" : "Language"}
                </span>
                <span className="mt-0.5 block text-[8px] font-medium text-neutral-500">
                  {lang === "ar" ? "لغة واجهة المتجر" : "Storefront language"}
                </span>
              </div>
              <div className="flex rounded-full bg-neutral-100 p-0.5">
                <button
                  type="button"
                  onClick={() => void setLang("ar")}
                  className={`min-h-11 min-w-11 rounded-full px-3 py-1.5 text-[9px] font-bold transition-colors ${lang === "ar" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-600"}`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => void setLang("en")}
                  className={`min-h-11 min-w-11 rounded-full px-3 py-1.5 text-[9px] font-bold transition-colors ${lang === "en" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-600"}`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="flex min-h-14 items-center justify-between border-t border-neutral-100 px-3.5">
              <div>
                <span className="block text-[11px] font-black text-neutral-800">
                  {lang === "ar" ? "البلد" : "Country"}
                </span>
                <span className="mt-0.5 block text-[8px] font-medium text-neutral-500">
                  {lang === "ar" ? "السوق والعملة" : "Market and currency"}
                </span>
              </div>
              <CountrySwitcher compact />
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4 text-center shadow-[0_12px_28px_-28px_rgba(23,105,224,.55)]">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1769e0]" aria-hidden />
              <p className="text-[10px] font-black text-neutral-700">GARHY Market</p>
            </div>
            <p className="mx-auto mt-1.5 max-w-[280px] text-[9px] font-medium leading-4 text-neutral-500">
              {lang === "ar"
                ? "إدارة الحساب والدخول والتفضيلات من واجهة واحدة متناسقة."
                : "Manage sign-in, account and preferences from one consistent interface."}
            </p>
            <div className="mt-4 flex justify-center gap-5 text-neutral-500" aria-hidden>
              <Instagram className="h-4 w-4" />
              <Linkedin className="h-4 w-4" />
              <Facebook className="h-4 w-4" />
            </div>
            <p className="mt-4 text-[8px] font-medium text-neutral-500">
              © 2026 GARHY Market. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileAuthOpen ? (
          <motion.div
            ref={mobileAuthDialogRef}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[130] overflow-y-auto bg-[linear-gradient(180deg,#f7faff_0%,#ffffff_24%)] px-4 pb-24 pt-4 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gt-auth-mobile-title"
            aria-describedby="gt-auth-mobile-description"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-[.08em] text-[#1769e0]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                GARHY Market
              </span>
              <button
                ref={mobileAuthCloseRef}
                type="button"
                onClick={closeMobileAuth}
                aria-label={lang === "ar" ? "إغلاق" : "Close"}
                className="grid h-11 w-11 place-items-center rounded-full border border-neutral-200 bg-white shadow-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-8 w-full max-w-md">
              <div className="mx-auto grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_14px_28px_-22px_rgba(23,105,224,.75)]">
                <img
                  src="/assets/garhy-brand-emblem-v2.webp"
                  alt=""
                  width={256}
                  height={256}
                  decoding="async"
                  data-primary-brand-image
                  className="h-[64px] w-[64px] object-contain"
                />
              </div>
              <h2
                id="gt-auth-mobile-title"
                className="mt-4 text-center text-2xl font-black text-neutral-950"
              >
                {lang === "ar" ? "أهلًا بك" : "Welcome"}
              </h2>
              <p
                id="gt-auth-mobile-description"
                className="mt-2 text-center text-sm text-neutral-600"
              >
                {t("auth.subtitle")}
              </p>
              <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-3 shadow-[0_18px_40px_-34px_rgba(23,105,224,.75)]">
                <AuthTabs />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="hidden min-h-screen lg:grid lg:grid-cols-2">
        <div className="relative flex flex-col justify-between border-e border-hairline bg-surface p-10">
          <Logo />
          <div className="max-w-md">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">GARHY Market</p>
            <p className="mt-4 font-display text-4xl font-semibold leading-tight">
              {t("brand.tagline")}
            </p>
            <div className="mt-4 h-px w-12 bg-gold" />
          </div>
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            © {new Date().getFullYear()} GARHY Market
          </p>
        </div>

        <div className="relative flex flex-col">
          <div className="absolute end-4 top-4 flex gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <div className="flex flex-1 items-center justify-center px-8 py-10">
            <div className="w-full max-w-md">
              <h1 className="font-display text-3xl font-semibold">{t("auth.title")}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{t("auth.subtitle")}</p>
              <div className="mt-3 h-px w-12 bg-gold" />
              <div className="mt-8">
                <AuthTabs idPrefix="desktop-" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmailSignIn({ idPrefix }: { idPrefix: string }) {
  const { lang, t } = useLanguage();
  const next = safeAuthDestination(Route.useSearch().next);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const arabic = lang === "ar";

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error")) {
      setErrorMessage(
        arabic
          ? "تعذر إكمال الدخول بواسطة Google. حاول مجددًا أو استخدم البريد الإلكتروني."
          : "Google sign-in could not be completed. Try again or use email.",
      );
    }
  }, [arabic]);

  const onGoogle = async () => {
    setErrorMessage("");
    setGoogleLoading(true);
    try {
      const redirectTo = new URL("/auth", window.location.origin);
      redirectTo.searchParams.set("next", next);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: redirectTo.toString() },
      });
      if (error) {
        setErrorMessage(
          arabic ? "تعذر بدء الدخول بواسطة Google." : "Google sign-in could not be started.",
        );
      }
    } catch {
      setErrorMessage(
        arabic ? "خدمة Google غير متاحة الآن." : "Google sign-in is unavailable right now.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalized = normalizeEmail(email);
    setErrorMessage("");
    if (!isValidEmail(normalized)) {
      setErrorMessage(arabic ? "أدخل بريدًا إلكترونيًا صالحًا." : "Enter a valid email address.");
      return;
    }
    if (!password) {
      setErrorMessage(arabic ? "أدخل كلمة المرور." : "Enter your password.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });
      if (error) {
        setErrorMessage(
          error.status === 429
            ? arabic
              ? "محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا."
              : "Too many attempts. Wait a moment, then try again."
            : arabic
              ? "تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور."
              : "Sign-in failed. Check your email and password.",
        );
        return;
      }
      toast.success(arabic ? "تم تسجيل الدخول بأمان." : "Signed in securely.");
      window.location.replace(next);
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر الوصول إلى خدمة الدخول. تحقق من الاتصال ثم حاول مجددًا."
          : "The sign-in service is unavailable. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}email`}>{t("auth.email")}</Label>
        <Input
          id={`${idPrefix}email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={loading}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={`${idPrefix}sign-in-error`}
          maxLength={254}
          required
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={`${idPrefix}password`}>{t("auth.password")}</Label>
          <Link
            to="/forgot-password"
            className="inline-flex min-h-11 items-center text-xs font-bold text-[#1769e0] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
          >
            {arabic ? "هل نسيت كلمة السر؟" : "Forgot password?"}
          </Link>
        </div>
        <div className="relative">
          <Input
            id={`${idPrefix}password`}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={`${idPrefix}sign-in-error`}
            className="pe-12"
            maxLength={128}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={loading}
            aria-label={
              showPassword
                ? arabic
                  ? "إخفاء كلمة المرور"
                  : "Hide password"
                : arabic
                  ? "إظهار كلمة المرور"
                  : "Show password"
            }
            className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-e-md text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden />
            ) : (
              <Eye className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </div>
      <div id={`${idPrefix}sign-in-error`} className="min-h-5 text-xs" aria-live="polite">
        {errorMessage ? (
          <p role="alert" className="font-semibold text-destructive">
            {errorMessage}
          </p>
        ) : null}
      </div>
      <Button type="submit" className="min-h-11 w-full" disabled={loading}>
        {loading ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : null}
        {arabic ? "تسجيل الدخول" : "Sign in"}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="min-h-11 w-full"
        onClick={() => void onGoogle()}
        disabled={loading || googleLoading}
        aria-label={arabic ? "المتابعة باستخدام Google" : "Continue with Google"}
      >
        {googleLoading ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : null}
        {arabic ? "المتابعة باستخدام Google" : "Continue with Google"}
      </Button>
      <div className="relative py-1" aria-hidden>
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-2 text-[10px] font-semibold text-muted-foreground">
            {arabic ? "أو" : "or"}
          </span>
        </div>
      </div>
      <Link
        to="/otp"
        data-auth-otp-method
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-start transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30 dark:border-blue-900/60 dark:bg-blue-950/20"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#1769e0]/10 text-[#1769e0]">
            <KeyRound className="h-4 w-4" aria-hidden />
          </span>
          <span className="min-w-0">
            <strong className="block text-sm font-black text-foreground">
              {arabic ? "الدخول برمز OTP" : "Sign in with OTP"}
            </strong>
            <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
              {arabic
                ? "رمز تحقق عبر بريدك الإلكتروني"
                : "Use a verification code sent to your email"}
            </span>
          </span>
        </span>
        <span className="text-xs font-black text-[#1769e0]" aria-hidden>
          {arabic ? "←" : "→"}
        </span>
      </Link>
    </form>
  );
}

function Register({ idPrefix }: { idPrefix: string }) {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const submitLockRef = useRef(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitLockRef.current) return;

    const normalizedEmail = normalizeEmail(email);
    if (name.trim().length < 2) {
      return toast.error(lang === "ar" ? "أدخل اسمك الكامل." : "Enter your full name.");
    }
    if (!isValidEmail(normalizedEmail)) {
      return toast.error(
        lang === "ar" ? "أدخل بريدًا إلكترونيًا صالحًا." : "Enter a valid email address.",
      );
    }
    if (password.length < 8) {
      return toast.error(
        lang === "ar"
          ? "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل."
          : "Password must be at least 8 characters.",
      );
    }

    submitLockRef.current = true;
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          // This registration flow verifies a six-digit Supabase email OTP in-app.
          // Do not attach a preview-origin redirect: Supabase requires every
          // emailRedirectTo value to be allow-listed, and an unlisted Vercel
          // preview URL can reject signup before the Send Email Hook runs.
          data: {
            full_name: name.trim(),
          },
        },
      });
      if (error) {
        const rateLimited =
          error.status === 429 ||
          error.code === "over_email_send_rate_limit" ||
          error.code === "over_request_rate_limit";
        return toast.error(
          rateLimited
            ? lang === "ar"
              ? "تمت محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة."
              : "Too many attempts. Wait a moment, then try again."
            : lang === "ar"
              ? "تعذر إنشاء الحساب بهذه البيانات. راجعها أو سجّل الدخول إذا كان لديك حساب."
              : "We could not create the account with these details. Review them or sign in if you already have an account.",
        );
      }

      if (data.session) {
        toast.success(lang === "ar" ? "تم إنشاء الحساب بأمان." : "Account created securely.");
        await navigate({ to: "/account", replace: true });
        return;
      }

      try {
        window.sessionStorage.setItem(
          EMAIL_OTP_PENDING_KEY,
          JSON.stringify({
            email: normalizedEmail,
            resendAt: Date.now() + OTP_RESEND_SECONDS * 1000,
          }),
        );
      } catch {
        // OTP verification still works if sessionStorage is unavailable.
      }

      toast.success(
        lang === "ar"
          ? "تم إرسال رمز التحقق إلى بريدك الإلكتروني."
          : "A verification code was sent to your email.",
      );
      await navigate({ to: "/otp", replace: true });
    } catch {
      toast.error(
        lang === "ar"
          ? "خدمة التسجيل غير متاحة الآن. حاول مجددًا بعد قليل."
          : "Registration is unavailable. Try again shortly.",
      );
    } finally {
      submitLockRef.current = false;
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" data-registration-form noValidate>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}name`}>{t("auth.name")}</Label>
        <Input
          id={`${idPrefix}name`}
          name="full_name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          disabled={loading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}r-email`}>{t("auth.email")}</Label>
        <Input
          id={`${idPrefix}r-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          disabled={loading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}r-password`}>{t("auth.password")}</Label>
        <Input
          id={`${idPrefix}r-password`}
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={loading}
          required
          minLength={8}
          maxLength={128}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {t("auth.signUp")}
      </Button>
    </form>
  );
}
