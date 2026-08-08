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
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { EmptyState } from "@/components/common/empty-state";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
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
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — GT Marketplace" },
      {
        name: "description",
        content: "Secure checkout powered by WooCommerce.",
      },
    ],
  }),
  loader: () => getStorePaymentMethods(),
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

function CheckoutPage() {
  const discoveredPaymentMethods = Route.useLoaderData() as StorePaymentMethod[];
  const { lang } = useLanguage();
  const { lines, subtotal, clear } = useCart();
  const { country } = useCountry();

  const [step, setStep] = useState<Step>(0);
  const [cart, setCart] = useState<StoreCartSnapshot | null>(null);
  const [shippingRateId, setShippingRateId] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CheckoutResult | null>(null);

  useEffect(() => {
    if (lines.length === 0) return;
    const cartToken = readWooCartToken();
    if (!cartToken) return;

    void getStoreCart({ data: { cartToken } })
      .then((snapshot) => {
        setCart(snapshot);
        const selected = snapshot.shippingRates.find((rate) => rate.selected);
        if (selected) setShippingRateId(selected.rateId);
      })
      .catch((reason) => {
        console.error("[checkout] Unable to refresh WooCommerce cart:", reason);
      });
  }, [lines.length]);

  const steps = useMemo(
    () => [
      { id: 0 as const, label: lang === "ar" ? "العنوان" : "Address" },
      { id: 1 as const, label: lang === "ar" ? "الشحن" : "Shipping" },
      { id: 2 as const, label: lang === "ar" ? "الدفع" : "Payment" },
      { id: 3 as const, label: lang === "ar" ? "المراجعة" : "Review" },
    ],
    [lang],
  );

  const addressValid = useMemo(
    () =>
      Boolean(form.email && form.name && form.phone && form.address && form.city && country.code),
    [country.code, form.address, form.city, form.email, form.name, form.phone],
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

  const displayCurrency = cart?.currencySymbol || cart?.currencyCode || "";
  const formatMoney = (value: number) =>
    `${displayCurrency} ${value.toLocaleString(lang === "ar" ? "ar" : "en", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`.trim();

  const currentSubtotal = cart?.subtotal ?? subtotal;
  const currentShipping = cart?.shippingTotal ?? 0;
  const currentTotal = cart?.total ?? currentSubtotal + currentShipping;

  const getTokenOrThrow = () => {
    const token = readWooCartToken();
    if (!token) {
      throw new Error(
        lang === "ar"
          ? "تعذر العثور على جلسة السلة. حدّث الصفحة وحاول مرة أخرى."
          : "The cart session is missing. Refresh the page and try again.",
      );
    }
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
        data: { cartToken, billingAddress, shippingAddress },
      });
      setCart(snapshot);

      const selected = snapshot.shippingRates.find((rate) => rate.selected);
      if (selected) setShippingRateId(selected.rateId);

      if (!snapshot.needsShipping) {
        setStep(2);
        return;
      }

      if (!snapshot.shippingRates.length) {
        setError(
          lang === "ar"
            ? "لا توجد طريقة شحن متاحة لهذا العنوان حاليًا. تحقق من العنوان أو مناطق الشحن في WooCommerce."
            : "No shipping method is available for this address. Check the address or WooCommerce shipping zones.",
        );
        setStep(1);
        return;
      }

      setStep(1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update the checkout address.");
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
        data: { cartToken, packageId: rate.packageId, rateId: rate.rateId },
      });
      setCart(snapshot);
      const selected = snapshot.shippingRates.find((candidate) => candidate.selected);
      setShippingRateId(selected?.rateId ?? rate.rateId);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to select the shipping method.");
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
        },
      });

      setOrder(result);

      if (result.redirectUrl) {
        if (!safePaymentRedirect(result.redirectUrl)) {
          throw new Error(
            lang === "ar"
              ? "أنشأ WooCommerce الطلب لكن رابط تحويل الدفع غير آمن أو غير صالح."
              : "WooCommerce created the order, but the payment redirect URL is invalid or unsafe.",
          );
        }
        return;
      }

      clear();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to place the WooCommerce order.");
    } finally {
      setWorking(false);
    }
  };

  if (lines.length === 0 && !order) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1 bg-surface/40">
          <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title={lang === "ar" ? "سلتك فارغة" : "Your cart is empty"}
              description={
                lang === "ar"
                  ? "أضف منتجات إلى السلة قبل المتابعة للدفع."
                  : "Add products to your cart before checking out."
              }
              action={
                <Link
                  to="/catalog"
                  className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {lang === "ar" ? "تصفح المتجر" : "Browse the shop"}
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
      <main className="flex-1 bg-surface/40">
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
                            {lang === "ar" ? "عنوان الفوترة والشحن" : "Billing & shipping address"}
                          </h1>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {lang === "ar"
                              ? "سيستخدم WooCommerce هذا العنوان لحساب الشحن المتاح."
                              : "WooCommerce will use this address to calculate eligible shipping rates."}
                          </p>
                        </div>
                        <CountrySwitcher compact />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {(
                          [
                            ["email", lang === "ar" ? "البريد الإلكتروني" : "Email", "email"],
                            ["name", lang === "ar" ? "الاسم الكامل" : "Full name", "text"],
                            ["phone", lang === "ar" ? "رقم الهاتف" : "Phone", "tel"],
                            ["zip", lang === "ar" ? "الرمز البريدي" : "Postal code", "text"],
                            ["address", lang === "ar" ? "العنوان" : "Address", "text"],
                            ["city", lang === "ar" ? "المدينة" : "City", "text"],
                            [
                              "state",
                              lang === "ar" ? "المحافظة / الولاية" : "State / province",
                              "text",
                            ],
                          ] as const
                        ).map(([key, label, type]) => {
                          const value = form[key];
                          const required = ["email", "name", "phone", "address", "city"].includes(
                            key,
                          );
                          const invalid = required && touched[key] && !value;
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
                          {lang === "ar" ? "طريقة الشحن" : "Shipping method"}
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {lang === "ar"
                            ? "الأسعار أدناه محسوبة مباشرة من مناطق الشحن في WooCommerce."
                            : "These rates are calculated directly from your WooCommerce shipping zones."}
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
                                {rate.price === 0
                                  ? lang === "ar"
                                    ? "مجاني"
                                    : "Free"
                                  : `${rate.currencySymbol} ${rate.price.toFixed(2)}`}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-hairline bg-surface p-5 text-sm text-muted-foreground">
                          {cart?.needsShipping
                            ? lang === "ar"
                              ? "لم يرجع WooCommerce أي سعر شحن لهذا العنوان."
                              : "WooCommerce returned no shipping rate for this address."
                            : lang === "ar"
                              ? "هذا الطلب لا يحتاج إلى شحن."
                              : "This order does not require shipping."}
                        </div>
                      )}
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <div className="mb-5">
                        <h2 className="font-display text-xl font-bold">
                          {lang === "ar" ? "طريقة الدفع" : "Payment method"}
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {lang === "ar"
                            ? "نعرض فقط البوابات المفعلة والمتاحة لهذا السلة في WooCommerce."
                            : "Only gateways enabled and eligible for this WooCommerce cart are shown."}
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
                                        {lang === "ar"
                                          ? "يتطلب تكامل بوابة"
                                          : "Gateway adapter required"}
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
                          {lang === "ar"
                            ? "لا توجد بوابة دفع مؤهلة حاليًا. فعّل بوابة دفع في WooCommerce أو أكمل تكامل البوابة الحالية."
                            : "No eligible payment gateway is available. Enable one in WooCommerce or complete the adapter for the current gateway."}
                        </div>
                      )}

                      <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Lock className="h-3 w-3" />
                        {lang === "ar"
                          ? "لا يتم تخزين بيانات بطاقات الدفع داخل GT Marketplace."
                          : "GT Marketplace does not store payment card data."}
                      </p>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <h2 className="mb-4 font-display text-xl font-bold">
                        {lang === "ar" ? "مراجعة الطلب" : "Review your order"}
                      </h2>
                      <ul className="divide-y divide-hairline">
                        {lines.map((line) => (
                          <li key={line.id} className="flex gap-3 py-3">
                            <div className="h-14 w-14 overflow-hidden rounded-lg bg-surface">
                              {line.product.image && (
                                <img
                                  src={line.product.image}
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
                          <p className="mt-1 text-muted-foreground">{form.email}</p>
                          <p className="text-muted-foreground">{form.phone}</p>
                        </div>
                        <div>
                          <p>{form.address}</p>
                          <p className="text-muted-foreground">
                            {[form.city, form.state, form.zip, country.name]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-hairline p-4 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-muted-foreground">
                            {lang === "ar" ? "الشحن" : "Shipping"}
                          </span>
                          <span className="font-semibold">
                            {selectedShippingRate?.name ||
                              (cart?.needsShipping
                                ? "—"
                                : lang === "ar"
                                  ? "غير مطلوب"
                                  : "Not required")}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <span className="text-muted-foreground">
                            {lang === "ar" ? "الدفع" : "Payment"}
                          </span>
                          <span className="font-semibold">
                            {selectedPaymentMethod?.title || "—"}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </motion.section>
              </AnimatePresence>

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
                  {lang === "ar" ? "السابق" : "Back"}
                </button>

                {step === 0 && (
                  <button
                    type="button"
                    disabled={working || !addressValid}
                    onClick={() => void syncAddressAndRates()}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {working && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    {lang === "ar" ? "احسب الشحن" : "Calculate shipping"}
                    <ChevronRight className="h-4 w-4" />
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
                    {lang === "ar" ? "متابعة للدفع" : "Continue to payment"}
                    <ChevronRight className="h-4 w-4" />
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
                    {lang === "ar" ? "مراجعة الطلب" : "Review order"}
                    <ChevronRight className="h-4 w-4" />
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
                    {lang === "ar" ? "تأكيد الطلب" : "Place order"}
                  </button>
                )}
              </div>
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="space-y-3 rounded-2xl border border-hairline bg-card p-5">
                <h3 className="font-display text-base font-bold">
                  {lang === "ar" ? "ملخص WooCommerce" : "WooCommerce summary"}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{lang === "ar" ? "المنتجات" : "Items"}</span>
                    <span className="font-semibold text-foreground">
                      {formatMoney(currentSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{lang === "ar" ? "الشحن" : "Shipping"}</span>
                    <span>{formatMoney(currentShipping)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-hairline pt-3">
                    <span className="font-display text-sm font-bold">
                      {lang === "ar" ? "الإجمالي" : "Total"}
                    </span>
                    <span className="font-display text-lg font-extrabold">
                      {formatMoney(currentTotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-hairline pt-3 text-[11px] text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3 w-3" />
                    {lang === "ar"
                      ? "الأسعار والمخزون من WooCommerce"
                      : "Pricing and stock from WooCommerce"}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Lock className="h-3 w-3" />
                    {lang === "ar" ? "جلسة سلة عبر Cart-Token" : "Cart session via Cart-Token"}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Truck className="h-3 w-3" />
                    {lang === "ar" ? `الشحن إلى ${country.nameAr}` : `Shipping to ${country.name}`}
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
                className="w-full max-w-md rounded-2xl bg-card p-8 text-center shadow-elevated"
              >
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-conversion text-conversion-foreground">
                  <PackageCheck className="h-10 w-10" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-extrabold">
                  {lang === "ar" ? "تم إنشاء الطلب" : "Order created"}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {lang === "ar" ? "رقم الطلب" : "Order number"}: #{order.orderId}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lang === "ar" ? "الحالة" : "Status"}: {order.status}
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-bold text-background"
                >
                  {lang === "ar" ? "العودة للرئيسية" : "Return home"}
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
