import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Facebook,
  Instagram,
  Loader2,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { SocialSignIn } from "@/components/auth/social-sign-in";
import { Logo } from "@/components/common/logo";
import { BrandMark } from "@/components/common/brand-mark";
import { LanguageToggle } from "@/components/common/language-toggle";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";
import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRY_CODES,
  type PhoneCountryCode,
} from "@/lib/commerce/phone-country-codes";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — HΛW¥Λ × GΛRH¥ TΞCH" }] }),
  component: AuthPage,
});

function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function maxLocalPhoneDigits(country: PhoneCountryCode): number {
  return Math.max(...country.localNumberLengths);
}

function normalizeInternationalPhone(country: PhoneCountryCode, localNumber: string): string {
  let nationalDigits = phoneDigits(localNumber);
  if (country.stripLeadingZero && nationalDigits.startsWith("0")) {
    nationalDigits = nationalDigits.slice(1);
  }
  return `${country.dialCode}${nationalDigits}`;
}

function isValidLocalPhone(country: PhoneCountryCode, localNumber: string): boolean {
  const digits = phoneDigits(localNumber);
  return country.localNumberLengths.includes(digits.length);
}

function isValidInternationalPhone(value: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(value);
}

function phoneLengthError(country: PhoneCountryCode, lang: string): string {
  const lengths = country.localNumberLengths.join(lang === "ar" ? " أو " : " or ");
  const name = lang === "ar" ? country.nameAr : country.name;
  return lang === "ar"
    ? `رقم الهاتف في ${name} يجب أن يتكون من ${lengths} رقمًا.`
    : `The phone number for ${name} must contain ${lengths} digits.`;
}

const EMAIL_OTP_LENGTH = 6;
const EMAIL_OTP_PENDING_KEY = "gt.auth.email-otp.pending.v1";

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function verificationErrorMessage(
  error: { code?: string; status?: number } | null,
  arabic: boolean,
): string {
  if (
    error?.status === 429 ||
    error?.code === "over_request_rate_limit" ||
    error?.code === "over_email_send_rate_limit"
  ) {
    return arabic
      ? "تمت محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة."
      : "Too many attempts. Wait a moment, then try again.";
  }
  return arabic
    ? "الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزًا جديدًا عند الحاجة."
    : "The code is incorrect or expired. Request a new code if needed.";
}

function PhoneNumberField({
  id,
  countryIso,
  onCountryChange,
  localNumber,
  onLocalNumberChange,
  disabled = false,
  required = true,
}: {
  id: string;
  countryIso: string;
  onCountryChange: (iso2: string) => void;
  localNumber: string;
  onLocalNumberChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
}) {
  const { lang } = useLanguage();
  const country =
    PHONE_COUNTRY_CODES.find((candidate) => candidate.iso2 === countryIso) || DEFAULT_PHONE_COUNTRY;
  const maxDigits = maxLocalPhoneDigits(country);
  const countryLabel = lang === "ar" ? "مفتاح الدولة" : "Country code";
  const numberLabel = lang === "ar" ? "رقم الهاتف" : "Phone number";

  const changeCountry = (iso2: string) => {
    const nextCountry =
      PHONE_COUNTRY_CODES.find((candidate) => candidate.iso2 === iso2) || DEFAULT_PHONE_COUNTRY;
    onCountryChange(nextCountry.iso2);
    onLocalNumberChange(phoneDigits(localNumber).slice(0, maxLocalPhoneDigits(nextCountry)));
  };

  const changeNumber = (value: string) => {
    onLocalNumberChange(phoneDigits(value).slice(0, maxDigits));
  };

  return (
    <div className="overflow-hidden rounded-xl border border-input bg-background shadow-sm transition-within focus-within:border-gold/55 focus-within:ring-2 focus-within:ring-gold/15">
      <div className="flex min-h-11 items-stretch">
        <div className="relative w-[6.75rem] shrink-0 border-e border-input bg-surface/65">
          <label className="sr-only" htmlFor={`${id}-country`}>
            {countryLabel}
          </label>
          <span
            data-phone-country-display
            className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 pe-5 text-sm font-extrabold"
            dir="ltr"
            aria-hidden
          >
            <span className="text-base leading-none">{country.flag}</span>
            <span>{country.dialCode}</span>
            <ChevronDown className="absolute end-2 h-3.5 w-3.5 text-muted-foreground" />
          </span>
          <select
            id={`${id}-country`}
            value={country.iso2}
            onChange={(event) => changeCountry(event.target.value)}
            disabled={disabled}
            aria-label={countryLabel}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
            dir="ltr"
          >
            {PHONE_COUNTRY_CODES.map((candidate) => (
              <option key={candidate.iso2} value={candidate.iso2}>
                {candidate.flag} {lang === "ar" ? candidate.nameAr : candidate.name} ·{" "}
                {candidate.dialCode}
              </option>
            ))}
          </select>
        </div>

        <div className="relative min-w-0 flex-1">
          <label className="sr-only" htmlFor={id}>
            {numberLabel}
          </label>
          <input
            id={id}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            value={localNumber}
            onChange={(event) => changeNumber(event.target.value)}
            disabled={disabled}
            required={required}
            maxLength={maxDigits}
            pattern="[0-9]*"
            placeholder={"X".repeat(maxDigits)}
            aria-label={numberLabel}
            data-phone-max-digits={maxDigits}
            data-phone-allowed-lengths={country.localNumberLengths.join(",")}
            className="h-11 w-full bg-transparent px-3 text-start text-sm font-semibold outline-none placeholder:text-muted-foreground/60 disabled:cursor-not-allowed disabled:opacity-60"
            dir="ltr"
          />
        </div>
      </div>
    </div>
  );
}

function AuthTabs({ idPrefix = "" }: { idPrefix?: string }) {
  const { t } = useLanguage();
  return (
    <Tabs defaultValue="email">
      <TabsList className="grid w-full grid-cols-2">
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
      <SocialSignIn />
    </Tabs>
  );
}

function AuthPage() {
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const [mobileAuthOpen, setMobileAuthOpen] = useState(false);
  const mobileAuthTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileAuthDialogRef = useRef<HTMLDivElement>(null);
  const mobileAuthCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active && data.session) void navigate({ to: "/account", replace: true });
      })
      .catch(() => {
        // The public auth page remains usable during a transient provider check.
      });
    return () => {
      active = false;
    };
  }, [navigate]);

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
      <div className="min-h-screen bg-background pb-24 lg:hidden" data-reference-account-guest>
        <section className="relative isolate overflow-hidden border-b border-orange-500/20 bg-[#080d15] px-4 pb-6 pt-5 text-center" style={{ backgroundImage: "linear-gradient(145deg,rgba(5,10,18,.80),rgba(8,13,21,.72),rgba(36,23,15,.82)),url(/assets/banners/hawiya-boxy-terminal.svg)", backgroundSize: "cover", backgroundPosition: "center 42%" }}>
          <div
            className="pointer-events-none absolute -end-14 -top-20 h-48 w-48 rounded-full bg-[#ff7621]/24 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-20 -start-12 h-40 w-40 rounded-full bg-[#ff9a56]/10 blur-3xl"
            aria-hidden
          />

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="gt-metallic-ring mx-auto grid h-[112px] w-[112px] place-items-center overflow-hidden bg-card"
            >
              <BrandMark className="h-[84px] w-[84px]" />
            </motion.div>

            <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-background/90 px-2.5 py-1 text-[9px] font-black tracking-[.08em] text-[#ff7621] shadow-sm">
              <Sparkles className="h-3 w-3" aria-hidden />
              HΛW¥Λ × GΛRH¥ TΞCH
            </span>

            <h1 className="mx-auto mt-3 max-w-[330px] text-[21px] font-black leading-[1.35] text-foreground">
              {lang === "ar"
                ? "حسابك هو مركز تجربتك في HΛW¥Λ × GΛRH¥ TΞCH"
                : "Your HΛW¥Λ × GΛRH¥ TΞCH experience starts here"}
            </h1>
            <p className="mx-auto mt-2 max-w-[315px] text-[10px] font-medium leading-5 text-muted-foreground">
              {lang === "ar"
                ? "سجّل الدخول للوصول إلى طلباتك، المفضلة، العناوين وإعدادات حسابك من مكان واحد."
                : "Sign in to access orders, wishlist, addresses and account settings in one place."}
            </p>

            <div className="mt-4 flex items-center justify-center gap-2 text-[9px] font-bold text-foreground/90">
              <span className="inline-flex items-center gap-1 rounded-full border border-hairline bg-card px-2.5 py-1.5 shadow-sm">
                <ShieldCheck className="h-3 w-3 text-[#ff7621]" aria-hidden />
                {lang === "ar" ? "حساب موحد" : "One account"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-hairline bg-card px-2.5 py-1.5 shadow-sm">
                <Sparkles className="h-3 w-3 text-[#ff7621]" aria-hidden />
                HANA Market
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
            className="relative h-12 w-full overflow-hidden rounded-xl bg-[#ff7621] text-sm font-black text-[#170b04] shadow-[0_14px_28px_-18px_rgba(255,118,33,.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/35 focus-visible:ring-offset-2"
          >
            <span className="relative z-10">
              {lang === "ar" ? "تسجيل الدخول / إنشاء حساب" : "Login / Sign up"}
            </span>
          </motion.button>

          <div className="overflow-hidden rounded-2xl border border-hairline bg-card shadow-[0_12px_28px_-26px_rgba(0,0,0,.55)]">
            <div className="flex min-h-14 items-center justify-between px-3.5">
              <div>
                <span className="block text-[11px] font-black text-foreground">
                  {lang === "ar" ? "اللغة" : "Language"}
                </span>
                <span className="mt-0.5 block text-[8px] font-medium text-muted-foreground">
                  {lang === "ar" ? "لغة واجهة المتجر" : "Storefront language"}
                </span>
              </div>
              <div className="flex rounded-full bg-surface p-0.5">
                <button
                  type="button"
                  onClick={() => void setLang("ar")}
                  className={`rounded-full px-3 py-1.5 text-[9px] font-bold transition-colors ${lang === "ar" ? "bg-[#ff7621] text-[#170b04] shadow-sm" : "text-muted-foreground"}`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => void setLang("en")}
                  className={`rounded-full px-3 py-1.5 text-[9px] font-bold transition-colors ${lang === "en" ? "bg-[#ff7621] text-[#170b04] shadow-sm" : "text-muted-foreground"}`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="flex min-h-14 items-center justify-between border-t border-hairline px-3.5">
              <div>
                <span className="block text-[11px] font-black text-foreground">
                  {lang === "ar" ? "البلد" : "Country"}
                </span>
                <span className="mt-0.5 block text-[8px] font-medium text-muted-foreground">
                  {lang === "ar" ? "السوق والعملة" : "Market and currency"}
                </span>
              </div>
              <CountrySwitcher compact />
            </div>
          </div>

          <div className="rounded-2xl border border-hairline bg-card p-4 text-center shadow-[0_12px_28px_-28px_rgba(255,118,33,.25)]">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#ff7621]" aria-hidden />
              <p className="text-[10px] font-black text-foreground/90">HΛW¥Λ × GΛRH¥ TΞCH</p>
            </div>
            <p className="mx-auto mt-1.5 max-w-[280px] text-[9px] font-medium leading-4 text-muted-foreground">
              {lang === "ar"
                ? "إدارة الحساب والدخول والتفضيلات من واجهة واحدة متناسقة."
                : "Manage sign-in, account and preferences from one consistent interface."}
            </p>
            <div className="mt-4 flex justify-center gap-5 text-muted-foreground" aria-label={lang === "ar" ? "حساباتنا على التواصل الاجتماعي" : "Our social media accounts"}>
              <a href="https://www.instagram.com/7awya.store?knvt=MTlham43M250YjlsZw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="transition-colors hover:text-[#ff7621] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621] rounded-md">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="https://facebook.com/HAWYA.STORE" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="transition-colors hover:text-[#ff7621] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621] rounded-md">
                <Facebook className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-4 text-[8px] font-medium text-muted-foreground" suppressHydrationWarning>
              © {new Date().getFullYear()} HΛW¥Λ × GΛRH¥ TΞCH by GARHY TECH. All rights reserved.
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
            className="fixed inset-0 z-[130] overflow-y-auto bg-[linear-gradient(180deg,#080d15_0%,#101a28_24%)] px-4 pb-24 pt-4 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gt-auth-mobile-title"
            aria-describedby="gt-auth-mobile-description"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-[.08em] text-[#ff7621]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                HΛW¥Λ × GΛRH¥ TΞCH
              </span>
              <button
                ref={mobileAuthCloseRef}
                type="button"
                onClick={closeMobileAuth}
                aria-label={lang === "ar" ? "إغلاق" : "Close"}
                className="grid h-10 w-10 place-items-center rounded-full border border-hairline bg-card shadow-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-8 w-full max-w-md">
              <div className="mx-auto grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-2xl border border-hairline bg-card shadow-[0_14px_28px_-22px_rgba(255,118,33,.25)]">
                <BrandMark className="h-[60px] w-[60px]" />
              </div>
              <h2
                id="gt-auth-mobile-title"
                className="mt-4 text-center text-2xl font-black text-foreground"
              >
                {lang === "ar" ? "أهلًا بك" : "Welcome"}
              </h2>
              <p
                id="gt-auth-mobile-description"
                className="mt-2 text-center text-sm text-muted-foreground"
              >
                {t("auth.subtitle")}
              </p>
              <div className="mt-8 rounded-2xl border border-hairline bg-card p-3 shadow-[0_18px_40px_-34px_rgba(255,118,33,.25)]">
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
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">HΛW¥Λ × GΛRH¥ TΞCH</p>
            <p className="mt-4 font-display text-4xl font-semibold leading-tight">
              {t("brand.tagline")}
            </p>
            <div className="mt-4 h-px w-12 bg-gold" />
          </div>
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            © {new Date().getFullYear()} HΛW¥Λ × GΛRH¥ TΞCH by GARHY TECH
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

async function createRequiredTotpChallenge(): Promise<{ factorId: string; challengeId: string } | null> {
  const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assuranceError) throw assuranceError;
  if (assurance.currentLevel === "aal2" || assurance.nextLevel !== "aal2") return null;
  const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
  if (factorsError) throw factorsError;
  const factor = factors.totp.find((candidate) => candidate.status === "verified");
  if (!factor) throw new Error("A verified authenticator is required for this account.");
  const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id });
  if (challengeError) throw challengeError;
  return { factorId: factor.id, challengeId: challenge.id };
}

function EmailSignIn({ idPrefix }: { idPrefix: string }) {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [totp, setTotp] = useState<{ factorId: string; challengeId: string } | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [verifyingTotp, setVerifyingTotp] = useState(false);
  const arabic = lang === "ar";

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return;
      const challenge = await createRequiredTotpChallenge();
      if (active && challenge) setTotp(challenge);
    })().catch(() => {
      if (active) setErrorMessage(arabic
        ? "تعذر التحقق من حالة المصادقة. أعد تحميل الصفحة أو سجّل الدخول مجددًا."
        : "Could not check your authentication state. Reload the page or sign in again.");
    });
    return () => { active = false; };
  }, [arabic]);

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
      const { error } = await supabase.auth.signInWithPassword({ email: normalized, password });
      if (error) {
        setErrorMessage(
          error.status === 429
            ? arabic ? "محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا." : "Too many attempts. Wait a moment, then try again."
            : error.code === "email_not_confirmed"
              ? arabic ? "لم يتم تأكيد بريدك بعد. افتح تبويب «إنشاء حساب» لإدخال رمز التحقق." : "Your email is not confirmed yet. Open “Create account” to enter the verification code."
              : arabic ? "تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور." : "Sign-in failed. Check your email and password.",
        );
        return;
      }
      const challenge = await createRequiredTotpChallenge();
      if (challenge) {
        setTotp(challenge);
        setTotpCode("");
        return;
      }
      toast.success(arabic ? "تم تسجيل الدخول بأمان." : "Signed in securely.");
      await navigate({ to: "/account", replace: true });
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر الوصول إلى خدمة الدخول أو التحقق. تحقق من الاتصال ثم حاول مجددًا."
          : "The sign-in or verification service is unavailable. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyTotp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!totp || !/^\d{6}$/.test(totpCode)) {
      setErrorMessage(arabic ? "أدخل رمز تطبيق المصادقة المكوّن من 6 أرقام." : "Enter the 6-digit authenticator code.");
      return;
    }
    setVerifyingTotp(true);
    setErrorMessage("");
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: totp.factorId,
        challengeId: totp.challengeId,
        code: totpCode,
      });
      if (error) {
        setErrorMessage(arabic ? "الرمز غير صحيح أو انتهت صلاحيته. حاول مجددًا." : "The code is invalid or expired. Try again.");
        setTotpCode("");
        return;
      }
      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.currentLevel !== "aal2") {
        setErrorMessage(arabic ? "لم يكتمل التحقق الإضافي. حاول مرة أخرى." : "The second verification step did not complete. Try again.");
        return;
      }
      toast.success(arabic ? "تم التحقق بخطوتين بنجاح." : "Two-step verification completed.");
      await navigate({ to: "/account", replace: true });
    } catch {
      setErrorMessage(arabic ? "تعذر إكمال التحقق. تحقق من الاتصال وحاول مجددًا." : "Could not complete verification. Check your connection and try again.");
    } finally {
      setVerifyingTotp(false);
    }
  };

  if (totp) {
    return (
      <form onSubmit={verifyTotp} className="space-y-4" noValidate data-login-totp-step>
        <div className="rounded-xl border border-brand/20 bg-brand-soft/60 p-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck className="h-5 w-5 text-[#ff7621]" aria-hidden />
            {arabic ? "تحقق بخطوتين" : "Two-step verification"}
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {arabic ? "أدخل الرمز الحالي من تطبيق المصادقة المرتبط بحسابك." : "Enter the current code from the authenticator app linked to your account."}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor={idPrefix + "totp-code"}>{arabic ? "رمز تطبيق المصادقة" : "Authenticator code"}</Label>
          <Input
            id={idPrefix + "totp-code"}
            name="totp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            value={totpCode}
            onChange={(event) => setTotpCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            disabled={verifyingTotp}
            className="h-12 text-center font-mono text-xl font-black tracking-[0.5em]"
            dir="ltr"
            required
          />
        </div>
        <div className="min-h-5 text-xs" aria-live="polite">
          {errorMessage ? <p role="alert" className="font-semibold text-destructive">{errorMessage}</p> : null}
        </div>
        <Button type="submit" className="min-h-11 w-full" disabled={verifyingTotp || totpCode.length !== 6}>
          {verifyingTotp ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : null}
          {arabic ? "تأكيد الرمز وتسجيل الدخول" : "Verify code and sign in"}
        </Button>
        <button type="button" className="w-full text-xs font-bold text-muted-foreground underline-offset-4 hover:underline" onClick={async () => { await supabase.auth.signOut(); setTotp(null); setTotpCode(""); setPassword(""); }}>
          {arabic ? "استخدام حساب آخر" : "Use another account"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor={idPrefix + "email"}>{t("auth.email")}</Label>
        <Input
          id={idPrefix + "email"}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={loading}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={idPrefix + "sign-in-error"}
          maxLength={254}
          required
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={idPrefix + "password"}>{t("auth.password")}</Label>
          <Link to="/forgot-password" className="text-xs font-bold text-[#ff7621] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/30">
            {arabic ? "هل نسيت كلمة السر؟" : "Forgot password?"}
          </Link>
        </div>
        <div className="relative">
          <Input
            id={idPrefix + "password"}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={idPrefix + "sign-in-error"}
            className="pe-12"
            maxLength={128}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={loading}
            aria-label={showPassword ? (arabic ? "إخفاء كلمة المرور" : "Hide password") : (arabic ? "إظهار كلمة المرور" : "Show password")}
            className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-e-md text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/30"
          >
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>
      <div id={idPrefix + "sign-in-error"} className="min-h-5 text-xs" aria-live="polite">
        {errorMessage ? <p role="alert" className="font-semibold text-destructive">{errorMessage}</p> : null}
      </div>
      <Button type="submit" className="min-h-11 w-full" disabled={loading}>
        {loading ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : null}
        {arabic ? "تسجيل الدخول" : "Sign in"}
      </Button>
    </form>
  );
}

type PendingSignup = { email: string; sentAt: number };

const RESEND_COOLDOWN_SECONDS = 60;

function readPendingSignup(): PendingSignup | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(EMAIL_OTP_PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingSignup>;
    if (typeof parsed.email !== "string" || typeof parsed.sentAt !== "number") return null;
    // A Supabase signup code expires after one hour; never resurrect stale state.
    if (Date.now() - parsed.sentAt > 60 * 60 * 1000) return null;
    return { email: parsed.email, sentAt: parsed.sentAt };
  } catch {
    return null;
  }
}

function writePendingSignup(value: PendingSignup | null) {
  if (typeof window === "undefined") return;
  try {
    if (value) window.sessionStorage.setItem(EMAIL_OTP_PENDING_KEY, JSON.stringify(value));
    else window.sessionStorage.removeItem(EMAIL_OTP_PENDING_KEY);
  } catch {
    // Storage can be unavailable (private mode); the in-memory state still works.
  }
}

function Register({ idPrefix }: { idPrefix: string }) {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_PHONE_COUNTRY.iso2);
  const [localPhone, setLocalPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState<PendingSignup | null>(null);
  const arabic = lang === "ar";
  const country = useMemo(
    () =>
      PHONE_COUNTRY_CODES.find((candidate) => candidate.iso2 === countryIso) ||
      DEFAULT_PHONE_COUNTRY,
    [countryIso],
  );
  const phone = normalizeInternationalPhone(country, localPhone);

  useEffect(() => {
    setPending(readPendingSignup());
  }, []);

  const startVerification = (address: string) => {
    const next = { email: address, sentAt: Date.now() };
    writePendingSignup(next);
    setPending(next);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = normalizeEmail(email);
    if (name.trim().length < 2) {
      return toast.error(arabic ? "أدخل اسمك الكامل." : "Enter your full name.");
    }
    if (!isValidEmail(normalizedEmail)) {
      return toast.error(arabic ? "أدخل بريدًا إلكترونيًا صالحًا." : "Enter a valid email address.");
    }
    if (!isValidLocalPhone(country, localPhone) || !isValidInternationalPhone(phone)) {
      return toast.error(phoneLengthError(country, lang));
    }
    if (password.length < 8) {
      return toast.error(
        arabic ? "كلمة المرور يجب ألا تقل عن 8 أحرف." : "The password must be at least 8 characters.",
      );
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? `${window.location.origin}/account` : undefined,
          data: {
            full_name: name.trim(),
            phone,
            phone_country: country.iso2,
            phone_dial_code: country.dialCode,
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
            ? arabic
              ? "تمت محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة."
              : "Too many attempts. Wait a moment, then try again."
            : arabic
              ? "تعذر إنشاء الحساب بهذه البيانات. راجعها أو سجّل الدخول إذا كان لديك حساب."
              : "We could not create the account with these details. Review them or sign in if you already have an account.",
        );
      }

      // Supabase returns a user with no identities when the address is already registered.
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return toast.error(
          arabic
            ? "هذا البريد مسجل بالفعل. سجّل الدخول أو استخدم «هل نسيت كلمة السر؟»."
            : "This email is already registered. Sign in or use “Forgot password?”.",
        );
      }

      if (data.session) {
        toast.success(arabic ? "تم إنشاء حسابك بنجاح." : "Your account is ready.");
        window.location.assign("/account");
        return;
      }

      startVerification(normalizedEmail);
      toast.success(
        arabic
          ? "أرسلنا رسالة تأكيد إلى بريدك."
          : "We sent a confirmation email to your inbox.",
      );
    } catch {
      toast.error(
        arabic
          ? "خدمة التسجيل غير متاحة الآن. حاول مجددًا بعد قليل."
          : "Registration is unavailable. Try again shortly.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (pending) {
    return (
      <SignupCodeStep
        idPrefix={idPrefix}
        pending={pending}
        onResent={(sentAt) => {
          const next = { email: pending.email, sentAt };
          writePendingSignup(next);
          setPending(next);
        }}
        onChangeEmail={() => {
          writePendingSignup(null);
          setPending(null);
        }}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}name`}>{t("auth.name")}</Label>
        <Input
          id={`${idPrefix}name`}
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
        <Label htmlFor={`${idPrefix}r-phone`}>{t("auth.phone")}</Label>
        <PhoneNumberField
          id={`${idPrefix}r-phone`}
          countryIso={countryIso}
          onCountryChange={setCountryIso}
          localNumber={localPhone}
          onLocalNumberChange={setLocalPhone}
          disabled={loading}
        />
        <p className="text-[11px] leading-4 text-muted-foreground">
          {arabic
            ? "اختر مفتاح الدولة ثم اكتب الرقم المحلي؛ عدد الخانات والحد الأقصى يتغيران تلقائيًا حسب الدولة."
            : "Choose the country code and enter the local number; the allowed length and maximum update automatically by country."}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}r-password`}>{t("auth.password")}</Label>
        <Input
          id={`${idPrefix}r-password`}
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
      <Button type="submit" className="min-h-11 w-full" disabled={loading}>
        {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden />}
        {t("auth.signUp")}
      </Button>
    </form>
  );
}

function SignupCodeStep({
  idPrefix,
  pending,
  onResent,
  onChangeEmail,
}: {
  idPrefix: string;
  pending: PendingSignup;
  onResent: (sentAt: number) => void;
  onChangeEmail: () => void;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const secondsLeft = Math.max(
    0,
    RESEND_COOLDOWN_SECONDS - Math.floor((now - pending.sentAt) / 1000),
  );

  const verify = async (token: string) => {
    if (verifying) return;
    if (!new RegExp(`^\\d{${EMAIL_OTP_LENGTH}}$`).test(token)) {
      setErrorMessage(arabic ? "أدخل الرمز المكون من 6 أرقام." : "Enter the 6-digit code.");
      return;
    }
    setErrorMessage("");
    setVerifying(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: pending.email,
        token,
        type: "signup",
      });
      if (error || !data.session) {
        setErrorMessage(verificationErrorMessage(error, arabic));
        setCode("");
        inputRef.current?.focus();
        return;
      }
      writePendingSignup(null);
      toast.success(arabic ? "تم تأكيد حسابك بنجاح." : "Your account is verified.");
      window.location.assign("/account");
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر الوصول إلى خدمة التحقق. تحقق من الاتصال ثم حاول مجددًا."
          : "The verification service is unavailable. Check your connection and try again.",
      );
    } finally {
      setVerifying(false);
    }
  };

  const resend = async () => {
    if (resending || secondsLeft > 0) return;
    setResending(true);
    setErrorMessage("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: pending.email,
        options: {
          emailRedirectTo: `${window.location.origin}/account`,
        },
      });
      if (error) {
        setErrorMessage(verificationErrorMessage(error, arabic));
        return;
      }
      onResent(Date.now());
      toast.success(arabic ? "أرسلنا رسالة جديدة." : "A new email was sent.");
    } catch {
      setErrorMessage(
        arabic ? "تعذر إرسال رسالة جديدة الآن." : "We could not send a new email right now.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void verify(code);
      }}
      className="space-y-4"
      noValidate
      data-signup-otp-step
    >
      <div className="rounded-xl border border-brand/20 bg-brand-soft/50 p-3.5">
        <div className="flex items-start gap-2.5">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#ff7621]" aria-hidden />
          <div className="min-w-0">
            <p className="text-sm font-black text-foreground">
              {arabic ? "أكّد بريدك الإلكتروني" : "Confirm your email"}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {arabic
                ? "أرسلنا رسالة تأكيد إلى العنوان التالي. أدخل رمز التحقق المكوّن من 6 أرقام، أو اضغط زر التأكيد داخل الرسالة:"
                : "We sent a confirmation email to the address below. Enter the 6-digit code, or tap the confirm button in the email:"}
            </p>
            <p className="mt-0.5 truncate text-xs font-bold text-foreground" dir="ltr">
              {pending.email}
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
              {arabic
                ? "إذا لم تجدها خلال دقيقة، راجع مجلد الرسائل غير المرغوب فيها (Spam)."
                : "If it does not arrive within a minute, check your Spam folder."}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}signup-code`}>
          {arabic ? "رمز التحقق" : "Verification code"}
        </Label>
        <Input
          ref={inputRef}
          id={`${idPrefix}signup-code`}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={EMAIL_OTP_LENGTH}
          value={code}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "").slice(0, EMAIL_OTP_LENGTH);
            setCode(digits);
            if (digits.length === EMAIL_OTP_LENGTH) void verify(digits);
          }}
          disabled={verifying}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={`${idPrefix}signup-code-error`}
          className="h-12 text-center font-mono text-xl font-black tracking-[0.5em]"
          dir="ltr"
          placeholder="••••••"
          required
        />
      </div>

      <div id={`${idPrefix}signup-code-error`} className="min-h-5 text-xs" aria-live="polite">
        {errorMessage ? (
          <p role="alert" className="font-semibold text-destructive">
            {errorMessage}
          </p>
        ) : null}
      </div>

      <Button type="submit" className="min-h-11 w-full" disabled={verifying}>
        {verifying ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : null}
        {arabic ? "تأكيد الحساب" : "Verify account"}
      </Button>

      <div className="flex items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={() => void resend()}
          disabled={resending || secondsLeft > 0}
          className="font-bold text-[#ff7621] disabled:cursor-not-allowed disabled:text-neutral-400"
        >
          {resending
            ? arabic
              ? "جارٍ الإرسال…"
              : "Sending…"
            : secondsLeft > 0
              ? arabic
                ? `إعادة الإرسال بعد ${secondsLeft} ث`
                : `Resend in ${secondsLeft}s`
              : arabic
                ? "إعادة الإرسال"
                : "Resend"}
        </button>
        <button
          type="button"
          onClick={onChangeEmail}
          disabled={verifying}
          className="font-semibold text-muted-foreground underline-offset-4 hover:underline"
        >
          {arabic ? "تغيير البريد" : "Change email"}
        </button>
      </div>
    </form>
  );
}
