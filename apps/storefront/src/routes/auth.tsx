import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Facebook,
  ImageIcon,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  Phone,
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
      <div className="min-h-screen bg-[#f4f4f4] pb-24 lg:hidden" data-reference-account-guest>
        <div className="bg-[#1f5fd5] px-4 pb-6 pt-5 text-center text-white">
          <div className="mx-auto grid h-24 w-40 place-items-center rounded-xl border border-dashed border-white/35 bg-white/10 text-white/70">
            <ImageIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-[19px] font-black">
            {lang === "ar"
              ? "أكثر من ملايين المنتجات من علامات عالمية"
              : "Millions of products from global brands"}
          </h1>
          <p className="mt-1 text-[11px] text-white/80">
            {lang === "ar" ? "تواصل مع عالم جديد كل يوم" : "Discover something new every day"}
          </p>
        </div>

        <div className="space-y-3 px-3 py-3">
          <button
            type="button"
            onClick={() => setMobileAuthOpen(true)}
            className="h-12 w-full rounded-md bg-neutral-950 text-sm font-black text-white"
          >
            {lang === "ar" ? "تسجيل الدخول / إنشاء حساب" : "Login / Sign up"}
          </button>

          <div className="rounded-xl bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-neutral-700">
                {lang === "ar" ? "اللغة" : "Language"}
              </span>
              <div className="flex rounded-full bg-neutral-100 p-0.5">
                <button
                  type="button"
                  onClick={() => void setLang("ar")}
                  className={`rounded-full px-3 py-1 text-[9px] font-bold ${lang === "ar" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-500"}`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => void setLang("en")}
                  className={`rounded-full px-3 py-1 text-[9px] font-bold ${lang === "en" ? "bg-white text-neutral-950 shadow-sm" : "text-neutral-500"}`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
              <span className="text-[11px] font-bold text-neutral-700">
                {lang === "ar" ? "البلد" : "Country"}
              </span>
              <CountrySwitcher compact />
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 text-center">
            <p className="text-[10px] font-bold text-neutral-500">
              {lang === "ar" ? "السياسات" : "Policies"}
            </p>
            <div className="mt-4 flex justify-center gap-5 text-neutral-400">
              <Instagram className="h-4 w-4" />
              <Linkedin className="h-4 w-4" />
              <Facebook className="h-4 w-4" />
            </div>
            <p className="mt-4 text-[8px] text-neutral-400">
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
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[130] overflow-y-auto bg-white px-4 pb-24 pt-4 lg:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMobileAuthOpen(false)}
                aria-label={lang === "ar" ? "إغلاق" : "Close"}
                className="grid h-9 w-9 place-items-center rounded-full bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-16 w-full max-w-md">
              <h2 className="text-center text-2xl font-black">
                {lang === "ar" ? "هلا! لنبدأ" : "Hello! Let's start"}
              </h2>
              <p className="mt-2 text-center text-sm text-neutral-500">{t("auth.subtitle")}</p>
              <div className="mt-8">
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
