import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  LoaderCircle,
  Lock,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useCart, useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import {
  getStoreCart,
  selectStoreShippingRate,
  updateStoreCustomer,
  type StoreCartSnapshot,
  type StoreShippingRate,
} from "@/lib/api/cart.functions";
import { processStoreCheckout, type CheckoutResult } from "@/lib/api/checkout.functions";
import {
  getStorePaymentMethods,
  type StorePaymentMethod,
} from "@/lib/api/payment-methods.functions";
import { readWooCartToken } from "@/lib/cart-session";
import {
  clearCheckoutForm,
  readCheckoutForm,
  writeCheckoutForm,
} from "@/lib/commerce/checkout-form-storage";
import { commerceErrorCode, commerceErrorMessage } from "@/lib/commerce/commerce-errors";
import { getMarketUi, interpolate } from "@/lib/commerce/market-ui";
import { cn } from "@/lib/utils";
import { STORE_DISPLAY_NAME } from "@/lib/brand";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: `Checkout — ${STORE_DISPLAY_NAME}` },
      {
        name: "description",
        content: `Secure ${STORE_DISPLAY_NAME} checkout with server-verified prices, stock and shipping.`,
      },
    ],
  }),
  loader: async () => {
    try {
      return await getStorePaymentMethods();
    } catch {
      // Public checkout rendering degrades safely when commerce is unavailable.
      // Mutations and final checkout remain fail-closed in the server boundary.
      return [];
    }
  },
  component: CheckoutPage,
});

type Step = 0 | 1 | 2 | 3;
type FormState = {
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

const EMPTY_FORM: FormState = {
  email: "",
  name: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  zip: "",
};

const REQUIRED_FIELDS = ["email", "name", "phone", "address", "city"] as const;

/** Pragmatic, permissive email shape check (the server remains authoritative). */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Accepts +, spaces, dashes, dots and parentheses; requires 7–15 digits (E.164 max). */
export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

function paymentIcon(methodId: string) {
  if (methodId === "cod") return Banknote;
  if (methodId === "bacs" || methodId === "cheque") return Wallet;
  return CreditCard;
}

function safePaymentRedirect(urlValue: string): boolean {
  if (!urlValue || typeof window === "undefined") return false;
  try {
    const url = new URL(urlValue, window.location.origin);
    const local =
      url.hostname === "localhost" ||
      url.hostname === "127.0.0.1" ||
      url.hostname.endsWith(".test");
    if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) return false;
    window.location.assign(url.toString());
    return true;
  } catch {
    return false;
  }
}

const ORDER_STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  pending: { ar: "بانتظار الدفع", en: "Awaiting payment" },
  processing: { ar: "قيد التجهيز", en: "Processing" },
  "on-hold": { ar: "قيد المراجعة", en: "On hold" },
  completed: { ar: "مكتمل", en: "Completed" },
  cancelled: { ar: "ملغى", en: "Cancelled" },
  failed: { ar: "فشل", en: "Failed" },
};

function CheckoutPage() {
  const loadedPaymentMethods = Route.useLoaderData() as StorePaymentMethod[];
  const { locale } = useLanguage();
  const ui = getMarketUi(locale);
  const commerceLocale: "ar" | "en" = locale.toLowerCase().startsWith("ar") ? "ar" : "en";
  const arabic = commerceLocale === "ar";
  const [discoveredPaymentMethods, setDiscoveredPaymentMethods] =
    useState<StorePaymentMethod[]>(loadedPaymentMethods);

  // Payment method titles are localized server-side; refresh on language change.
  useEffect(() => {
    let active = true;
    void getStorePaymentMethods({ data: { locale: commerceLocale } })
      .then((methods) => {
        if (active) setDiscoveredPaymentMethods(methods);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [commerceLocale]);

  // Known UI-thrown messages pass through; coded commerce errors are localized;
  // anything else (validation/provider text) is replaced by safe copy.
  const describeError = (reason: unknown, fallback: string) => {
    if (reason instanceof Error && reason.message === ui.checkout.cartMissing)
      return reason.message;
    const code = commerceErrorCode(reason);
    if (code === "COMMERCE_UNAVAILABLE") {
      return reason instanceof Error && /GARHY_COMMERCE:/.test(reason.message)
        ? commerceErrorMessage(reason, commerceLocale)
        : fallback;
    }
    return commerceErrorMessage(reason, commerceLocale);
  };
  const { lines, subtotal, clear } = useCart();
  const { country } = useCountry();

  const [step, setStep] = useState<Step>(0);
  const [cart, setCart] = useState<StoreCartSnapshot | null>(null);
  const [shippingRateId, setShippingRateId] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formRestored, setFormRestored] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CheckoutResult | null>(null);

  // Restore what the customer typed in this tab (after hydration, client only).
  useEffect(() => {
    const saved = readCheckoutForm();
    if (saved) setForm((current) => ({ ...current, ...saved }));
    setFormRestored(true);
  }, []);

  // Save as they type, but never before the restore above has run.
  useEffect(() => {
    if (formRestored && !order) writeCheckoutForm(form);
  }, [form, formRestored, order]);

  useEffect(() => {
    if (lines.length === 0) return;
    const cartToken = readWooCartToken();
    if (!cartToken) return;

    void getStoreCart({ data: { cartToken, locale: commerceLocale } })
      .then((snapshot) => {
        setCart(snapshot);
        const selected = snapshot.shippingRates.find((rate) => rate.selected);
        if (selected) setShippingRateId(selected.rateId);
      })
      .catch((reason) => {
        console.error("[checkout] Unable to refresh GARHY Native Commerce cart:", reason);
      });
  }, [commerceLocale, lines.length]);

  const steps = useMemo(
    () => [
      { id: 0 as const, label: ui.checkout.stepAddress },
      { id: 1 as const, label: ui.checkout.stepShipping },
      { id: 2 as const, label: ui.checkout.stepPayment },
      { id: 3 as const, label: ui.checkout.stepReview },
    ],
    [ui],
  );

  // Per-field validation message (empty string = valid).
  const fieldError = (key: keyof FormState): string => {
    const value = form[key].trim();
    const required = (REQUIRED_FIELDS as readonly string[]).includes(key);
    if (required && !value) return arabic ? "هذا الحقل مطلوب" : "This field is required";
    if (key === "email" && value && !isValidEmail(value)) {
      return arabic ? "أدخل بريدًا إلكترونيًا صحيحًا مثل name@example.com" : "Enter a valid email, e.g. name@example.com";
    }
    if (key === "phone" && value && !isValidPhone(value)) {
      return arabic
        ? "أدخل رقم هاتف صحيحًا (7 إلى 15 رقمًا، مع مفتاح الدولة إن أمكن)"
        : "Enter a valid phone number (7–15 digits, country code recommended)";
    }
    return "";
  };

  const addressValid = useMemo(
    () =>
      Boolean(
        country.code &&
          REQUIRED_FIELDS.every((key) => form[key].trim()) &&
          isValidEmail(form.email) &&
          isValidPhone(form.phone),
      ),
    [country.code, form],
  );

  const paymentMethods = useMemo(() => {
    if (!cart?.paymentMethods?.length) return discoveredPaymentMethods;
    const allowed = new Set(cart.paymentMethods);
    return discoveredPaymentMethods.filter((method) => allowed.has(method.id));
  }, [cart?.paymentMethods, discoveredPaymentMethods]);

  const selectedPaymentMethod =
    paymentMethods.find((method) => method.id === paymentMethodId) ?? null;
  const selectedShippingRate =
    cart?.shippingRates.find((rate) => rate.rateId === shippingRateId) ?? null;

  useEffect(() => {
    if (paymentMethodId && paymentMethods.some((method) => method.id === paymentMethodId)) return;
    const firstUsable = paymentMethods.find((method) => !method.requiresFields);
    setPaymentMethodId(firstUsable?.id ?? "");
  }, [paymentMethodId, paymentMethods]);

  const formatMoney = (value: number) => {
    const currencyCode = cart?.currencyCode;
    if (currencyCode && /^[A-Z]{3}$/.test(currencyCode)) {
      try {
        return new Intl.NumberFormat(country.locale, {
          style: "currency",
          currency: currencyCode,
          currencyDisplay: "narrowSymbol",
        }).format(value);
      } catch {
        /* use the Woo symbol fallback below */
      }
    }

    const symbol = cart?.currencySymbol || currencyCode || "";
    return `${symbol} ${value.toLocaleString(country.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`.trim();
  };

  const currentSubtotal = cart?.subtotal ?? subtotal;
  const currentShipping = cart?.shippingTotal ?? 0;
  const currentTotal = cart?.total ?? currentSubtotal + currentShipping;

  const localizedCountryName = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" }).of(country.code) || country.name;
    } catch {
      return country.name;
    }
  }, [country.code, country.name, locale]);

  const getTokenOrThrow = () => {
    const token = readWooCartToken();
    if (!token) throw new Error(ui.checkout.cartMissing);
    return token;
  };

  const buildAddresses = () => {
    const { firstName, lastName } = splitName(form.name);
    const common = {
      first_name: firstName,
      last_name: lastName,
      company: "",
      address_1: form.address.trim(),
      address_2: "",
      city: form.city.trim(),
      state: form.state.trim(),
      postcode: form.zip.trim(),
      country: country.code,
      phone: form.phone.trim(),
    };

    return {
      shippingAddress: common,
      billingAddress: { ...common, email: form.email.trim() },
    };
  };

  const syncAddressAndRates = async () => {
    if (!addressValid) {
      setTouched({
        email: true,
        name: true,
        phone: true,
        address: true,
        city: true,
        state: true,
        zip: true,
      });
      return;
    }

    setWorking(true);
    setError("");
    try {
      const cartToken = getTokenOrThrow();
      const { billingAddress, shippingAddress } = buildAddresses();
      const snapshot = await updateStoreCustomer({
        data: { cartToken, billingAddress, shippingAddress, locale: commerceLocale },
      });
      setCart(snapshot);

      const selected = snapshot.shippingRates.find((rate) => rate.selected);
      if (selected) setShippingRateId(selected.rateId);

      if (!snapshot.needsShipping) {
        setStep(2);
        return;
      }

      if (!snapshot.shippingRates.length) {
        setError(ui.checkout.noShippingMethod);
        setStep(1);
        return;
      }

      setStep(1);
    } catch (reason) {
      setError(describeError(reason, ui.checkout.noShippingMethod));
    } finally {
      setWorking(false);
    }
  };

  const chooseShippingRate = async (rate: StoreShippingRate) => {
    setWorking(true);
    setError("");
    try {
      const cartToken = getTokenOrThrow();
      const snapshot = await selectStoreShippingRate({
        data: {
          cartToken,
          packageId: rate.packageId,
          rateId: rate.rateId,
          locale: commerceLocale,
        },
      });
      setCart(snapshot);
      const selected = snapshot.shippingRates.find((candidate) => candidate.selected);
      setShippingRateId(selected?.rateId ?? rate.rateId);
    } catch (reason) {
      setError(describeError(reason, ui.checkout.noShippingMethod));
    } finally {
      setWorking(false);
    }
  };

  const placeOrder = async () => {
    if (!selectedPaymentMethod || selectedPaymentMethod.requiresFields) return;

    setWorking(true);
    setError("");
    try {
      const cartToken = getTokenOrThrow();
      const { billingAddress, shippingAddress } = buildAddresses();
      const result = await processStoreCheckout({
        data: {
          cartToken,
          billingAddress,
          shippingAddress,
          paymentMethod: selectedPaymentMethod.id,
          paymentData: [],
          customerNote: "",
          locale: commerceLocale,
        },
      });

      setOrder(result);
      // The order exists now: the saved form is no longer needed.
      clearCheckoutForm();

      if (result.redirectUrl) {
        if (!safePaymentRedirect(result.redirectUrl)) {
          throw new Error(ui.checkout.unsafePaymentRedirect);
        }
        return;
      }

      clear();
    } catch (reason) {
      setError(
        reason instanceof Error && reason.message === ui.checkout.unsafePaymentRedirect
          ? reason.message
          : describeError(reason, ui.checkout.noEligibleGateway),
      );
    } finally {
      setWorking(false);
    }
  };

  const orderStatusLabel = (status: string) =>
    ORDER_STATUS_LABELS[status]?.[commerceLocale] ?? status;

  if (lines.length === 0 && !order) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1 bg-surface/40">
          <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title={ui.cart.empty}
              description={ui.checkout.emptyDescription}
              action={
                <Link
                  to="/catalog"
                  className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {ui.checkout.browseShop}
                </Link>
              }
            />
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-surface/40 pb-24 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between gap-2">
            {steps.map((item, index) => {
              const active = step === item.id;
              const completed = step > item.id;
              return (
                <div key={item.id} className="flex flex-1 items-center gap-2">
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-full text-sm font-bold transition-colors",
                        completed
                          ? "bg-conversion text-conversion-foreground"
                          : active
                            ? "bg-foreground text-background"
                            : "bg-surface text-muted-foreground",
                      )}
                      aria-current={active ? "step" : undefined}
                    >
                      {completed ? <Check className="h-4 w-4" /> : index + 1}
                    </div>
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        active ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-surface">
                      <div
                        className="h-full bg-conversion transition-[width] duration-300"
                        style={{ width: step > item.id ? "100%" : "0%" }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              <AnimatePresence mode="wait">
                <motion.section
                  key={step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-hairline bg-card p-5 sm:p-6"
                >
                  {step === 0 && (
                    <>
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                          <h1 className="font-display text-xl font-bold">
                            {ui.checkout.billingShippingAddress}
                          </h1>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {ui.checkout.addressHelp}
                          </p>
                        </div>
                        <CountrySwitcher compact />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {(
                          [
                            ["email", ui.checkout.email, "email"],
                            ["name", ui.checkout.fullName, "text"],
                            ["phone", ui.checkout.phone, "tel"],
                            ["zip", ui.checkout.postalCode, "text"],
                            ["address", ui.checkout.address, "text"],
                            ["city", ui.checkout.city, "text"],
                            ["state", ui.checkout.stateProvince, "text"],
                          ] as const
                        ).map(([key, label, type]) => {
                          const value = form[key];
                          const required = (REQUIRED_FIELDS as readonly string[]).includes(key);
                          const message = touched[key] ? fieldError(key) : "";
                          const invalid = Boolean(message);
                          const messageId = `checkout-${key}-error`;
                          return (
                            <label
                              key={key}
                              className={cn(
                                "text-xs font-semibold",
                                key === "address" && "sm:col-span-2",
                              )}
                            >
                              <span className="mb-1 block text-muted-foreground">
                                {label}
                                {required ? " *" : ""}
                              </span>
                              <input
                                type={type}
                                value={value}
                                required={required}
                                inputMode={
                                  key === "phone" ? "tel" : key === "email" ? "email" : undefined
                                }
                                dir={key === "email" || key === "phone" ? "ltr" : undefined}
                                aria-invalid={invalid || undefined}
                                aria-describedby={invalid ? messageId : undefined}
                                autoComplete={
                                  key === "email"
                                    ? "email"
                                    : key === "phone"
                                      ? "tel"
                                      : key === "zip"
                                        ? "postal-code"
                                        : key === "city"
                                          ? "address-level2"
                                          : key === "state"
                                            ? "address-level1"
                                            : key === "address"
                                              ? "street-address"
                                              : "name"
                                }
                                onChange={(event) =>
                                  setForm((current) => ({ ...current, [key]: event.target.value }))
                                }
                                onBlur={() =>
                                  setTouched((current) => ({ ...current, [key]: true }))
                                }
                                className={cn(
                                  "h-11 w-full rounded-xl border bg-background px-3 text-sm font-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
                                  invalid
                                    ? "border-destructive focus:border-destructive"
                                    : "border-hairline focus:border-brand",
                                )}
                              />
                              {invalid && (
                                <span
                                  id={messageId}
                                  className="mt-1 block text-[11px] font-medium text-destructive"
                                >
                                  {message}
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div className="mb-5">
                        <h2 className="font-display text-xl font-bold">
                          {ui.checkout.shippingMethod}
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {ui.checkout.shippingRatesHelp}
                        </p>
                      </div>

                      {cart?.needsShipping && cart.shippingRates.length ? (
                        <div className="space-y-2">
                          {cart.shippingRates.map((rate) => (
                            <button
                              key={`${rate.packageId}:${rate.rateId}`}
                              type="button"
                              disabled={working}
                              onClick={() => void chooseShippingRate(rate)}
                              aria-pressed={shippingRateId === rate.rateId}
                              className={cn(
                                "flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60",
                                shippingRateId === rate.rateId
                                  ? "border-foreground bg-surface"
                                  : "border-hairline hover:border-foreground/30",
                              )}
                            >
                              <div className="flex items-start gap-3">
                                <Truck className="mt-0.5 h-4 w-4 text-brand" />
                                <div>
                                  <p className="text-sm font-bold">{rate.name}</p>
                                  {(rate.description || rate.deliveryTime) && (
                                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                                      {[rate.description, rate.deliveryTime]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="font-display text-sm font-extrabold">
                                {rate.price === 0 ? ui.cart.free : formatMoney(rate.price)}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-hairline bg-surface p-5 text-sm text-muted-foreground">
                          {cart?.needsShipping
                            ? ui.checkout.noShippingRate
                            : ui.checkout.noShippingRequired}
                        </div>
                      )}
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <div className="mb-5">
                        <h2 className="font-display text-xl font-bold">
                          {ui.checkout.paymentMethod}
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {ui.checkout.paymentHelp}
                        </p>
                      </div>

                      {paymentMethods.length ? (
                        <div className="space-y-2">
                          {paymentMethods.map((method) => {
                            const Icon = paymentIcon(method.id);
                            const unavailable = method.requiresFields;
                            return (
                              <button
                                key={method.id}
                                type="button"
                                disabled={unavailable || working}
                                onClick={() => setPaymentMethodId(method.id)}
                                aria-pressed={paymentMethodId === method.id && !unavailable}
                                className={cn(
                                  "flex w-full items-start gap-3 rounded-xl border p-4 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                                  unavailable && "cursor-not-allowed opacity-50",
                                  paymentMethodId === method.id && !unavailable
                                    ? "border-foreground bg-surface"
                                    : "border-hairline",
                                )}
                              >
                                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm font-bold">{method.title}</span>
                                    {unavailable && (
                                      <span className="rounded-full bg-surface px-2 py-1 text-[10px] font-semibold text-muted-foreground">
                                        {ui.checkout.gatewayAdapterRequired}
                                      </span>
                                    )}
                                  </div>
                                  {method.description && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {method.description}
                                    </p>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm">
                          {ui.checkout.noEligibleGateway}
                        </div>
                      )}

                      <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Lock className="h-3 w-3" />
                        {ui.checkout.noCardStorage}
                      </p>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <h2 className="mb-4 font-display text-xl font-bold">
                        {ui.checkout.reviewOrder}
                      </h2>
                      <ul className="divide-y divide-hairline">
                        {lines.map((line) => (
                          <li key={line.id} className="flex gap-3 py-3">
                            <div className="h-14 w-14 overflow-hidden rounded-lg bg-surface">
                              {line.product.image && (
                                <img
                                  
                                  alt={line.product.imageAlt || line.product.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-1 text-sm font-semibold">
                                {line.product.title}
                              </p>
                              <p className="text-[11px] text-muted-foreground">×{line.qty}</p>
                            </div>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 grid gap-3 rounded-xl bg-surface p-4 text-xs sm:grid-cols-2">
                        <div>
                          <p className="font-bold">{form.name}</p>
                          <p className="mt-1 text-muted-foreground" dir="ltr">
                            {form.email}
                          </p>
                          <p className="text-muted-foreground" dir="ltr">
                            {form.phone}
                          </p>
                        </div>
                        <div>
                          <p>{form.address}</p>
                          <p className="text-muted-foreground">
                            {[form.city, form.state, form.zip, localizedCountryName]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-hairline p-4 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-muted-foreground">{ui.cart.shipping}</span>
                          <span className="font-semibold">
                            {selectedShippingRate?.name ||
                              (cart?.needsShipping ? "—" : ui.checkout.notRequired)}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <span className="text-muted-foreground">{ui.checkout.stepPayment}</span>
                          <span className="font-semibold">
                            {selectedPaymentMethod?.title || "—"}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </motion.section>
              </AnimatePresence>

              {/* Below lg the summary sits after the buttons, so the live total is repeated here. */}
              <div
                className="flex items-baseline justify-between gap-3 rounded-2xl border border-hairline bg-card px-4 py-3 lg:hidden"
                data-checkout-mobile-total
                aria-live="polite"
              >
                <span className="text-sm font-bold">{ui.cart.total}</span>
                <span className="font-display text-lg font-extrabold">
                  {formatMoney(currentTotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep((current) => Math.max(0, current - 1) as Step);
                  }}
                  disabled={step === 0 || working}
                  className="h-11 rounded-full border border-hairline px-5 text-sm font-semibold transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40"
                >
                  {ui.checkout.back}
                </button>

                {step === 0 && (
                  <button
                    type="button"
                    disabled={working}
                    aria-disabled={!addressValid}
                    onClick={() => void syncAddressAndRates()}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-40",
                      !addressValid && "opacity-60",
                    )}
                  >
                    {working && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    {ui.checkout.calculateShipping}
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                )}

                {step === 1 && (
                  <button
                    type="button"
                    disabled={working || Boolean(cart?.needsShipping && !shippingRateId)}
                    onClick={() => {
                      setError("");
                      setStep(2);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-bold text-background disabled:opacity-40"
                  >
                    {ui.checkout.continueToPayment}
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                )}

                {step === 2 && (
                  <button
                    type="button"
                    disabled={
                      working || !selectedPaymentMethod || selectedPaymentMethod.requiresFields
                    }
                    onClick={() => {
                      setError("");
                      setStep(3);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-bold text-background disabled:opacity-40"
                  >
                    {ui.checkout.reviewOrder}
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                )}

                {step === 3 && (
                  <button
                    type="button"
                    disabled={
                      working || !selectedPaymentMethod || selectedPaymentMethod.requiresFields
                    }
                    onClick={() => void placeOrder()}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-conversion px-6 text-sm font-bold text-conversion-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {working ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}
                    {ui.checkout.placeOrder}
                  </button>
                )}
              </div>
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="space-y-3 rounded-2xl border border-hairline bg-card p-5">
                <h3 className="font-display text-base font-bold">{ui.checkout.wooSummary}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{ui.checkout.items}</span>
                    <span className="font-semibold text-foreground">
                      {formatMoney(currentSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{ui.cart.shipping}</span>
                    <span>{formatMoney(currentShipping)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-hairline pt-3">
                    <span className="font-display text-sm font-bold">{ui.cart.total}</span>
                    <span className="font-display text-lg font-extrabold">
                      {formatMoney(currentTotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-hairline pt-3 text-[11px] text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3 w-3" />
                    {ui.checkout.pricingStockWoo}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Lock className="h-3 w-3" />
                    {ui.checkout.cartTokenSession}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Truck className="h-3 w-3" />
                    {interpolate(ui.cart.shippingTo, { country: localizedCountryName })}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <AnimatePresence>
          {order && !order.redirectUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="checkout-order-created-title"
                className="w-full max-w-md rounded-2xl bg-card p-8 text-center shadow-elevated"
              >
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-conversion text-conversion-foreground">
                  <PackageCheck className="h-10 w-10" />
                </div>
                <h3
                  id="checkout-order-created-title"
                  className="mt-5 font-display text-2xl font-extrabold"
                >
                  {ui.checkout.orderCreated}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {ui.checkout.orderNumber}: #{order.orderId}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {ui.checkout.status}: {orderStatusLabel(order.status)}
                </p>
                <Link
                  to="/"
                  autoFocus
                  className="mt-6 inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-bold text-background"
                >
                  {ui.checkout.returnHome}
                </Link>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <SiteFooter />
    </div>
  );
}
