import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Facebook,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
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
import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRY_CODES,
  type PhoneCountryCode,
} from "@/lib/commerce/phone-country-codes";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — GARHY«GT»TECH" }] }),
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

function AuthTabs() {
  const { t } = useLanguage();
  return (
    <Tabs defaultValue="email">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="email">
          <Mail className="me-2 h-3.5 w-3.5" />
          {t("auth.tabEmail")}
        </TabsTrigger>
        <TabsTrigger value="phone">
          <Phone className="me-2 h-3.5 w-3.5" />
          {t("auth.tabPhone")}
        </TabsTrigger>
        <TabsTrigger value="register">
          <UserPlus className="me-2 h-3.5 w-3.5" />
          {t("auth.tabRegister")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="email" className="mt-6">
        <EmailSignIn />
      </TabsContent>
      <TabsContent value="phone" className="mt-6">
        <PhoneSignIn />
      </TabsContent>
      <TabsContent value="register" className="mt-6">
        <Register />
      </TabsContent>
    </Tabs>
  );
}

function AuthPage() {
  const { t, lang, setLang } = useLanguage();
  const [mobileAuthOpen, setMobileAuthOpen] = useState(false);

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
                src="/assets/garhy-primary-brand.webp"
                alt="GARHY TECH GT"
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
              GARHY TECH · GT MARKETPLACE
            </span>

            <h1 className="mx-auto mt-3 max-w-[330px] text-[21px] font-black leading-[1.35] text-neutral-950">
              {lang === "ar"
                ? "حسابك هو مركز تجربتك في GARHY TECH"
                : "Your GARHY TECH experience starts here"}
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
                {lang === "ar" ? "Hana AI" : "Hana AI"}
              </span>
            </div>
          </div>
        </section>

        <div className="space-y-3 px-3 py-3">
          <motion.button
            type="button"
            onClick={() => setMobileAuthOpen(true)}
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
                  className={`rounded-full px-3 py-1.5 text-[9px] font-bold transition-colors ${lang === "ar" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-600"}`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => void setLang("en")}
                  className={`rounded-full px-3 py-1.5 text-[9px] font-bold transition-colors ${lang === "en" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-600"}`}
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
              <p className="text-[10px] font-black text-neutral-700">
                {lang === "ar" ? "GARHY TECH" : "GARHY TECH"}
              </p>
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
              © 2026 GARHY TECH. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileAuthOpen ? (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[130] overflow-y-auto bg-[linear-gradient(180deg,#f7faff_0%,#ffffff_24%)] px-4 pb-24 pt-4 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={lang === "ar" ? "تسجيل الدخول أو إنشاء حساب" : "Login or create account"}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-[.08em] text-[#1769e0]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                GARHY TECH
              </span>
              <button
                type="button"
                onClick={() => setMobileAuthOpen(false)}
                aria-label={lang === "ar" ? "إغلاق" : "Close"}
                className="grid h-10 w-10 place-items-center rounded-full border border-neutral-200 bg-white shadow-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-8 w-full max-w-md">
              <div className="mx-auto grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_14px_28px_-22px_rgba(23,105,224,.75)]">
                <img
                  src="/assets/garhy-primary-brand.webp"
                  alt=""
                  width={256}
                  height={256}
                  decoding="async"
                  data-primary-brand-image
                  className="h-[64px] w-[64px] object-contain"
                />
              </div>
              <h2 className="mt-4 text-center text-2xl font-black text-neutral-950">
                {lang === "ar" ? "أهلًا بك" : "Welcome"}
              </h2>
              <p className="mt-2 text-center text-sm text-neutral-600">{t("auth.subtitle")}</p>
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
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">
              GARHY«GT»TECH
            </p>
            <p className="mt-4 font-display text-4xl font-semibold leading-tight">
              {t("brand.tagline")}
            </p>
            <div className="mt-4 h-px w-12 bg-gold" />
          </div>
          <p className="text-xs text-muted-foreground" suppressHydrationWarning>
            © {new Date().getFullYear()} GARHY«GT»TECH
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
                <AuthTabs />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmailSignIn() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Signed in");
    navigate({ to: "/account" });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">{t("auth.email")}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">{t("auth.password")}</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {t("auth.signIn")}
      </Button>
    </form>
  );
}

function PhoneSignIn() {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [countryIso, setCountryIso] = useState(DEFAULT_PHONE_COUNTRY.iso2);
  const [localPhone, setLocalPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const country = useMemo(
    () =>
      PHONE_COUNTRY_CODES.find((candidate) => candidate.iso2 === countryIso) ||
      DEFAULT_PHONE_COUNTRY,
    [countryIso],
  );
  const phone = normalizeInternationalPhone(country, localPhone);

  const sendOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidLocalPhone(country, localPhone) || !isValidInternationalPhone(phone)) {
      return toast.error(phoneLengthError(country, lang));
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("OTP sent");
  };

  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: "sms" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Signed in");
    navigate({ to: "/account" });
  };

  return (
    <form onSubmit={sent ? verify : sendOtp} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="phone">{t("auth.phone")}</Label>
        <PhoneNumberField
          id="phone"
          countryIso={countryIso}
          onCountryChange={setCountryIso}
          localNumber={localPhone}
          onLocalNumberChange={setLocalPhone}
          disabled={sent}
        />
      </div>
      {sent ? (
        <div className="space-y-2">
          <Label htmlFor="otp">{t("auth.otp")}</Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={(event) => setOtp(event.target.value)}
            required
          />
        </div>
      ) : null}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {sent ? t("auth.verify") : t("auth.sendOtp")}
      </Button>
    </form>
  );
}

function Register() {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_PHONE_COUNTRY.iso2);
  const [localPhone, setLocalPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const country = useMemo(
    () =>
      PHONE_COUNTRY_CODES.find((candidate) => candidate.iso2 === countryIso) ||
      DEFAULT_PHONE_COUNTRY,
    [countryIso],
  );
  const phone = normalizeInternationalPhone(country, localPhone);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidLocalPhone(country, localPhone) || !isValidInternationalPhone(phone)) {
      return toast.error(phoneLengthError(country, lang));
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: {
          full_name: name,
          phone,
          phone_country: country.iso2,
          phone_dial_code: country.dialCode,
        },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created — check your email");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">{t("auth.name")}</Label>
        <Input
          id="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-email">{t("auth.email")}</Label>
        <Input
          id="r-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-phone">{t("auth.phone")}</Label>
        <PhoneNumberField
          id="r-phone"
          countryIso={countryIso}
          onCountryChange={setCountryIso}
          localNumber={localPhone}
          onLocalNumberChange={setLocalPhone}
        />
        <p className="text-[11px] leading-4 text-muted-foreground">
          {lang === "ar"
            ? "اختر مفتاح الدولة ثم اكتب الرقم المحلي؛ عدد الخانات والحد الأقصى يتغيران تلقائيًا حسب الدولة."
            : "Choose the country code and enter the local number; the allowed length and maximum update automatically by country."}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-password">{t("auth.password")}</Label>
        <Input
          id="r-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={6}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {t("auth.signUp")}
      </Button>
    </form>
  );
}
