import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addStoreCartItem,
  clearStoreCart,
  getStoreCart,
  removeStoreCartItem,
  updateStoreCartItem,
  type StoreCartSnapshot,
} from "@/lib/api/cart.functions";
import { getDisplayFxRates } from "@/lib/api/fx.functions";
import { getMarketFromEdge } from "@/lib/api/market-detection.functions";
import { formatMarketAmount, resolveMarketConversionRate } from "@/lib/commerce/market-currency";
import { WOO_CART_TOKEN_STORAGE_KEY } from "@/lib/cart-session";
import type { AutomotiveVerificationEvidence } from "@/lib/commerce/automotive-verification";
import { COUNTRIES, type Country } from "@/lib/commerce/markets";
import { useTranslation } from "react-i18next";
import { commerceErrorMessage } from "@/lib/commerce/commerce-errors";
import { toast } from "sonner";

/** Commerce payload language follows the active UI language (Arabic default). */
export function currentCommerceLocale(language: string | null | undefined = "ar"): "ar" | "en" {
  return (language || "ar").toLowerCase().startsWith("ar") ? "ar" : "en";
}

export type Product = {
  id: string;
  slug: string;
  title: string;
  brand?: string;
  price: number;
  compareAt?: number;
  image: string;
  imageAlt?: string;
  rating?: number;
  reviews?: number;
  badge?: "best-seller" | "trending" | "new" | "limited";
  freeShipping?: boolean;
  fastDelivery?: boolean;
  automotiveVerification?: AutomotiveVerificationEvidence;
  variants?: { id: string; label: string; swatch?: string }[];
};

export type CartLine = {
  id: string;
  product: Product;
  variantId?: string;
  qty: number;
};

export type { Country } from "@/lib/commerce/markets";
export { COUNTRIES } from "@/lib/commerce/markets";

const ls = {
  get<T>(key: string, fallback: T): T {
    try {
      if (typeof window === "undefined") return fallback;
      const value = window.localStorage.getItem(key);
      return value ? (JSON.parse(value) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage is optional */
    }
  },
  remove(key: string) {
    try {
      if (typeof window !== "undefined") window.localStorage.removeItem(key);
    } catch {
      /* storage is optional */
    }
  },
};

function writeMarketPreferenceCookie(code: string) {
  try {
    if (typeof document === "undefined") return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `gt_market_country=${encodeURIComponent(code)}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Market cookies are optional; localStorage remains the fallback.
  }
}

function hasExplicitLanguagePreference() {
  try {
    const local = window.localStorage.getItem("gt.ui-language.v1");
    if (local === "ar" || local === "en") return true;
    return document.cookie.split(";").some((part) => {
      const [name, value] = part.trim().split("=", 2);
      return (
        name === "gt_ui_language" &&
        (decodeURIComponent(value ?? "") === "ar" || decodeURIComponent(value ?? "") === "en")
      );
    });
  } catch {
    return false;
  }
}

export type FxStatus = "idle" | "loading" | "ready" | "stale" | "unavailable";

type CountryCtx = {
  country: Country;
  setCountry: (code: string) => void;
  format: (amount: number) => string;
  countries: Country[];
  storeCurrencyCode: string;
  storeCurrencySymbol: string;
  displayCurrencyCode: string;
  displayCurrencySymbol: string;
  conversionRate: number | null;
  isConverted: boolean;
  fxStatus: FxStatus;
  fxUpdatedAt: string | null;
};

const CountryContext = createContext<CountryCtx | null>(null);
export function useCountry() {
  const value = useContext(CountryContext);
  if (!value) throw new Error("useCountry must be used within CommerceProvider");
  return value;
}

type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (product: Product, qty?: number, variantId?: string, origin?: DOMRect) => void;
  remove: (lineId: string) => void;
  setQty: (lineId: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (value: boolean) => void;
  flyOrigin: DOMRect | null;
  flyNonce: number;
  bumpNonce: number;
};
const CartContext = createContext<CartCtx | null>(null);
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CommerceProvider");
  return value;
}

type WishCtx = {
  items: Product[];
  has: (id: string) => boolean;
  toggle: (product: Product) => void;
  remove: (id: string) => void;
  count: number;
};
const WishContext = createContext<WishCtx | null>(null);
export function useWishlist() {
  const value = useContext(WishContext);
  if (!value) throw new Error("useWishlist must be used within CommerceProvider");
  return value;
}

const LEGACY_CART_KEY = "rwgh.cart.v1";
const WISH_KEY = "rwgh.wishlist.v1";
const COUNTRY_KEY = "rwgh.country.v1";
const FX_CACHE_PREFIX = "garhy.fx.v1";
const FX_CLIENT_CACHE_MAX_AGE_MS = 48 * 60 * 60 * 1000;

type StoredFxSnapshot = {
  baseCode: string;
  rates: Record<string, number>;
  updatedAt: string;
  savedAt: number;
};

function validRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function CommerceProvider({
  children,
  initialCountryCode,
}: {
  children: ReactNode;
  initialCountryCode: string;
}) {
  const { i18n } = useTranslation();
  const hasInitialCountry = COUNTRIES.some((item) => item.code === initialCountryCode);
  const initialCountry = hasInitialCountry ? initialCountryCode : "SA";
  const [countryCode, setCountryCode] = useState(initialCountry);
  const [countryReady, setCountryReady] = useState(hasInitialCountry);
  const getCommerceLocale = useCallback(
    () => currentCommerceLocale(i18n.resolvedLanguage || i18n.language),
    [i18n],
  );
  // Prices use the selected or browser-region market's local display currency.
  // The server remains authoritative for settlement and checkout amounts.
  const [storeCurrencyCode, setStoreCurrencyCode] = useState("USD");
  const [storeCurrencySymbol, setStoreCurrencySymbol] = useState("$");
  const [fxRates, setFxRates] = useState<Record<string, number>>({});
  const [fxStatus, setFxStatus] = useState<FxStatus>("idle");
  const [fxUpdatedAt, setFxUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    if (hasInitialCountry) {
      // Keep the next server render aligned with this request's seeded market.
      ls.set(COUNTRY_KEY, initialCountry);
      writeMarketPreferenceCookie(initialCountry);
      return;
    }

    // A shopper's saved choice takes priority over location detection when no initial market is available.
    const saved = ls.get<string | null>(COUNTRY_KEY, null);
    if (saved && COUNTRIES.some((item) => item.code === saved)) {
      setCountryCode(saved);
      setCountryReady(true);
      writeMarketPreferenceCookie(saved);
      return;
    }

    let active = true;
    const resolveLocaleCountry = () => {
      try {
        const locale = (navigator.language || "").toUpperCase();
        return COUNTRIES.find((item) => locale.endsWith(`-${item.code}`))?.code ?? "SA";
      } catch {
        return "SA";
      }
    };

    void getMarketFromEdge()
      .then((edgeCountry) => {
        if (!active) return;
        setCountryCode(edgeCountry ?? resolveLocaleCountry());
        setCountryReady(true);
      })
      .catch(() => {
        if (!active) return;
        setCountryCode(resolveLocaleCountry());
        setCountryReady(true);
      });

    return () => {
      active = false;
    };
  }, [hasInitialCountry, initialCountry]);

  const country = useMemo(
    () => COUNTRIES.find((item) => item.code === countryCode) || COUNTRIES[0],
    [countryCode],
  );

  const setCountry = useCallback((code: string) => {
    if (!COUNTRIES.some((item) => item.code === code)) return;
    setCountryCode(code);
    ls.set(COUNTRY_KEY, code);
    writeMarketPreferenceCookie(code);
  }, []);

  useEffect(() => {
    if (!countryReady) return;
    const target = country.uiLocale;
    if (typeof window !== "undefined") {
      window.localStorage.setItem("rw_lang", target);
    }
    if (!hasExplicitLanguagePreference() && (i18n.resolvedLanguage || i18n.language) !== target) {
      void i18n.changeLanguage(target);
    }
  }, [country.uiLocale, countryReady, i18n]);

  useEffect(() => {
    const baseCode = storeCurrencyCode.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(baseCode)) {
      setFxRates({});
      setFxUpdatedAt(null);
      setFxStatus("idle");
      return;
    }

    let active = true;
    const cacheKey = `${FX_CACHE_PREFIX}.${baseCode}`;
    const cached = ls.get<StoredFxSnapshot | null>(cacheKey, null);
    const cachedIsUsable = Boolean(
      cached &&
      cached.baseCode === baseCode &&
      Date.now() - cached.savedAt <= FX_CLIENT_CACHE_MAX_AGE_MS &&
      Object.values(cached.rates).some(validRate),
    );

    if (cachedIsUsable && cached) {
      setFxRates(cached.rates);
      setFxUpdatedAt(cached.updatedAt);
      setFxStatus("stale");
    } else {
      setFxRates({});
      setFxUpdatedAt(null);
      setFxStatus("loading");
    }

    void getDisplayFxRates({ data: { baseCode } })
      .then((snapshot) => {
        if (!active) return;
        setFxRates(snapshot.rates);
        setFxUpdatedAt(snapshot.updatedAt);
        setFxStatus("ready");
        ls.set(cacheKey, {
          ...snapshot,
          savedAt: Date.now(),
        } satisfies StoredFxSnapshot);
      })
      .catch((error) => {
        if (!active) return;
        console.warn("[fx] Unable to refresh display exchange rates:", error);
        setFxStatus(cachedIsUsable ? "stale" : "unavailable");
      });

    return () => {
      active = false;
    };
  }, [storeCurrencyCode]);

  const conversionRate = useMemo(
    () => resolveMarketConversionRate(storeCurrencyCode, country.currency, fxRates),
    [country.currency, fxRates, storeCurrencyCode],
  );

  const isConverted = Boolean(
    conversionRate && storeCurrencyCode && storeCurrencyCode !== country.currency,
  );
  const displayCurrencyCode = conversionRate ? country.currency : storeCurrencyCode;
  const displayCurrencySymbol = conversionRate ? country.symbol : storeCurrencySymbol;

  const format = useCallback(
    (amount: number) =>
      formatMarketAmount({
        amount,
        locale: country.locale,
        settlementCurrencyCode: storeCurrencyCode,
        marketCurrencyCode: country.currency,
        conversionRate,
        marketSymbol: country.symbol,
        settlementSymbol: storeCurrencySymbol,
      }),
    [
      conversionRate,
      country.currency,
      country.locale,
      country.symbol,
      storeCurrencyCode,
      storeCurrencySymbol,
    ],
  );

  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartToken, setCartToken] = useState<string | null>(null);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [open, setOpen] = useState(false);
  const [flyOrigin, setFlyOrigin] = useState<DOMRect | null>(null);
  const [flyNonce, setFlyNonce] = useState(0);
  const [bumpNonce, setBumpNonce] = useState(0);

  const applyCartSnapshot = useCallback((snapshot: StoreCartSnapshot) => {
    setCartToken(snapshot.cartToken);
    ls.set(WOO_CART_TOKEN_STORAGE_KEY, snapshot.cartToken);
    setCartSubtotal(snapshot.subtotal);
    setStoreCurrencyCode(snapshot.currencyCode || "USD");
    setStoreCurrencySymbol(snapshot.currencySymbol || "$");
    setLines(
      snapshot.lines.map((line) => ({
        id: line.key,
        qty: line.quantity,
        product: {
          id: line.productId,
          slug: line.slug,
          title: line.name,
          price: line.price,
          compareAt: line.regularPrice ?? undefined,
          image: line.image.src,
          imageAlt: line.image.alt,
        },
      })),
    );
  }, []);

  useEffect(() => {
    ls.remove(LEGACY_CART_KEY);
    const savedToken = ls.get<string | null>(WOO_CART_TOKEN_STORAGE_KEY, null);
    void getStoreCart({
      data: {
        cartToken: savedToken ?? undefined,
        locale: getCommerceLocale(),
      },
    })
      .then(applyCartSnapshot)
      .catch((error) => {
        console.error("[cart] Unable to initialize GARHY cart:", error);
        if (savedToken) ls.remove(WOO_CART_TOKEN_STORAGE_KEY);
      });
  }, [applyCartSnapshot, getCommerceLocale]);

  // Product names in the cart come from the server in the active language;
  // refresh them when the shopper switches between Arabic and English.
  useEffect(() => {
    const onLanguageChanged = () => {
      const token = ls.get<string | null>(WOO_CART_TOKEN_STORAGE_KEY, null);
      if (!token) return;
      void getStoreCart({
        data: { cartToken: token, locale: getCommerceLocale() },
      })
        .then(applyCartSnapshot)
        .catch(() => undefined);
    };
    i18n.on("languageChanged", onLanguageChanged);
    return () => {
      i18n.off("languageChanged", onLanguageChanged);
    };
  }, [applyCartSnapshot, getCommerceLocale, i18n]);

  const ensureCartToken = useCallback(async () => {
    if (cartToken) return cartToken;
    const snapshot = await getStoreCart({
      data: { cartToken: undefined, locale: getCommerceLocale() },
    });
    applyCartSnapshot(snapshot);
    return snapshot.cartToken;
  }, [applyCartSnapshot, cartToken, getCommerceLocale]);

  const add = useCallback<CartCtx["add"]>(
    (product, qty = 1, variantId, origin) => {
      if (origin) {
        setFlyOrigin(origin);
        setFlyNonce((nonce) => nonce + 1);
      }
      setBumpNonce((nonce) => nonce + 1);
      void (async () => {
        try {
          const token = await ensureCartToken();
          const requestedId = Number(variantId || product.id);
          if (!Number.isInteger(requestedId) || requestedId <= 0) {
            throw new Error("GARHY product ID is invalid.");
          }
          applyCartSnapshot(
            await addStoreCartItem({
              data: {
                cartToken: token,
                productId: requestedId,
                quantity: Math.max(1, Math.floor(qty)),
                locale: getCommerceLocale(),
              },
            }),
          );
        } catch (error) {
          console.error("[cart] Unable to add item:", error);
          toast.error(commerceErrorMessage(error, getCommerceLocale()));
        }
      })();
    },
    [applyCartSnapshot, ensureCartToken, getCommerceLocale],
  );

  const remove = useCallback(
    (lineId: string) => {
      if (!cartToken) return;
      void removeStoreCartItem({
        data: { cartToken, key: lineId, locale: getCommerceLocale() },
      })
        .then(applyCartSnapshot)
        .catch((error) => {
          console.error("[cart] Unable to remove item:", error);
          toast.error(commerceErrorMessage(error, getCommerceLocale()));
        });
    },
    [applyCartSnapshot, cartToken, getCommerceLocale],
  );

  const setQty = useCallback(
    (lineId: string, qty: number) => {
      if (!cartToken) return;
      const quantity = Math.floor(qty);
      const request =
        quantity <= 0
          ? removeStoreCartItem({
              data: { cartToken, key: lineId, locale: getCommerceLocale() },
            })
          : updateStoreCartItem({
              data: {
                cartToken,
                key: lineId,
                quantity,
                locale: getCommerceLocale(),
              },
            });
      void request.then(applyCartSnapshot).catch((error) => {
        console.error("[cart] Unable to update quantity:", error);
        toast.error(commerceErrorMessage(error, getCommerceLocale()));
      });
    },
    [applyCartSnapshot, cartToken, getCommerceLocale],
  );

  const clear = useCallback(() => {
    if (!cartToken) {
      setLines([]);
      setCartSubtotal(0);
      return;
    }
    void clearStoreCart({
      data: { cartToken, locale: getCommerceLocale() },
    })
      .then(applyCartSnapshot)
      .catch((error) => console.error("[cart] Unable to clear cart:", error));
  }, [applyCartSnapshot, cartToken, getCommerceLocale]);

  const count = useMemo(() => lines.reduce((sum, line) => sum + line.qty, 0), [lines]);
  const [wish, setWish] = useState<Product[]>([]);
  useEffect(() => setWish(ls.get<Product[]>(WISH_KEY, [])), []);
  useEffect(() => ls.set(WISH_KEY, wish), [wish]);
  const wishHas = useCallback((id: string) => wish.some((item) => item.id === id), [wish]);
  const wishToggle = useCallback((product: Product) => {
    setWish((current) =>
      current.some((item) => item.id === product.id)
        ? current.filter((item) => item.id !== product.id)
        : [...current, product],
    );
  }, []);
  const wishRemove = useCallback((id: string) => {
    setWish((current) => current.filter((item) => item.id !== id));
  }, []);

  return (
    <CountryContext.Provider
      value={{
        country,
        setCountry,
        format,
        countries: COUNTRIES,
        storeCurrencyCode,
        storeCurrencySymbol,
        displayCurrencyCode,
        displayCurrencySymbol,
        conversionRate,
        isConverted,
        fxStatus,
        fxUpdatedAt,
      }}
    >
      <CartContext.Provider
        value={{
          lines,
          count,
          subtotal: cartSubtotal,
          add,
          remove,
          setQty,
          clear,
          open,
          setOpen,
          flyOrigin,
          flyNonce,
          bumpNonce,
        }}
      >
        <WishContext.Provider
          value={{
            items: wish,
            has: wishHas,
            toggle: wishToggle,
            remove: wishRemove,
            count: wish.length,
          }}
        >
          {children}
        </WishContext.Provider>
      </CartContext.Provider>
    </CountryContext.Provider>
  );
}
