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
import { WOO_CART_TOKEN_STORAGE_KEY } from "@/lib/cart-session";

/* ============================================================
   TYPES
============================================================ */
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
  variants?: { id: string; label: string; swatch?: string }[];
};

export type CartLine = {
  id: string; // WooCommerce cart item key
  product: Product;
  variantId?: string;
  qty: number;
};

export type Country = {
  code: string;
  name: string;
  nameAr: string;
  flag: string;
  currency: string;
  symbol: string;
  rate: number; // legacy display metadata only; never used to calculate commerce prices
  lang: "ar" | "en";
  shipping: string;
  shippingAr: string;
};

export const COUNTRIES: Country[] = [
  {
    code: "EG",
    name: "Egypt",
    nameAr: "مصر",
    flag: "🇪🇬",
    currency: "EGP",
    symbol: "ج.م",
    rate: 48.5,
    lang: "ar",
    shipping: "3–6 days",
    shippingAr: "٣–٦ أيام",
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    nameAr: "السعودية",
    flag: "🇸🇦",
    currency: "SAR",
    symbol: "ر.س",
    rate: 3.75,
    lang: "ar",
    shipping: "1–3 days",
    shippingAr: "١–٣ أيام",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    nameAr: "الإمارات",
    flag: "🇦🇪",
    currency: "AED",
    symbol: "د.إ",
    rate: 3.67,
    lang: "ar",
    shipping: "1–2 days",
    shippingAr: "١–٢ أيام",
  },
  {
    code: "QA",
    name: "Qatar",
    nameAr: "قطر",
    flag: "🇶🇦",
    currency: "QAR",
    symbol: "ر.ق",
    rate: 3.64,
    lang: "ar",
    shipping: "2–4 days",
    shippingAr: "٢–٤ أيام",
  },
  {
    code: "KW",
    name: "Kuwait",
    nameAr: "الكويت",
    flag: "🇰🇼",
    currency: "KWD",
    symbol: "د.ك",
    rate: 0.31,
    lang: "ar",
    shipping: "2–4 days",
    shippingAr: "٢–٤ أيام",
  },
  {
    code: "BH",
    name: "Bahrain",
    nameAr: "البحرين",
    flag: "🇧🇭",
    currency: "BHD",
    symbol: "د.ب",
    rate: 0.38,
    lang: "ar",
    shipping: "2–4 days",
    shippingAr: "٢–٤ أيام",
  },
  {
    code: "OM",
    name: "Oman",
    nameAr: "عمان",
    flag: "🇴🇲",
    currency: "OMR",
    symbol: "ر.ع",
    rate: 0.38,
    lang: "ar",
    shipping: "2–4 days",
    shippingAr: "٢–٤ أيام",
  },
  {
    code: "JO",
    name: "Jordan",
    nameAr: "الأردن",
    flag: "🇯🇴",
    currency: "JOD",
    symbol: "د.ا",
    rate: 0.71,
    lang: "ar",
    shipping: "3–5 days",
    shippingAr: "٣–٥ أيام",
  },
  {
    code: "IQ",
    name: "Iraq",
    nameAr: "العراق",
    flag: "🇮🇶",
    currency: "IQD",
    symbol: "د.ع",
    rate: 1310,
    lang: "ar",
    shipping: "4–7 days",
    shippingAr: "٤–٧ أيام",
  },
  {
    code: "TR",
    name: "Turkey",
    nameAr: "تركيا",
    flag: "🇹🇷",
    currency: "TRY",
    symbol: "₺",
    rate: 34,
    lang: "en",
    shipping: "3–6 days",
    shippingAr: "٣–٦ أيام",
  },
  {
    code: "GB",
    name: "United Kingdom",
    nameAr: "المملكة المتحدة",
    flag: "🇬🇧",
    currency: "GBP",
    symbol: "£",
    rate: 0.79,
    lang: "en",
    shipping: "4–7 days",
    shippingAr: "٤–٧ أيام",
  },
  {
    code: "DE",
    name: "Germany",
    nameAr: "ألمانيا",
    flag: "🇩🇪",
    currency: "EUR",
    symbol: "€",
    rate: 0.93,
    lang: "en",
    shipping: "4–7 days",
    shippingAr: "٤–٧ أيام",
  },
  {
    code: "FR",
    name: "France",
    nameAr: "فرنسا",
    flag: "🇫🇷",
    currency: "EUR",
    symbol: "€",
    rate: 0.93,
    lang: "en",
    shipping: "4–7 days",
    shippingAr: "٤–٧ أيام",
  },
  {
    code: "CA",
    name: "Canada",
    nameAr: "كندا",
    flag: "🇨🇦",
    currency: "CAD",
    symbol: "C$",
    rate: 1.36,
    lang: "en",
    shipping: "5–8 days",
    shippingAr: "٥–٨ أيام",
  },
  {
    code: "US",
    name: "United States",
    nameAr: "الولايات المتحدة الأمريكية",
    flag: "🇺🇸",
    currency: "USD",
    symbol: "$",
    rate: 1,
    lang: "en",
    shipping: "5–8 days",
    shippingAr: "٥–٨ أيام",
  },
];

/* ============================================================
   STORAGE
============================================================ */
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
      if (typeof window === "undefined") return;
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage is optional */
    }
  },
  remove(key: string) {
    try {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(key);
    } catch {
      /* storage is optional */
    }
  },
};

/* ============================================================
   COUNTRY + STORE CURRENCY
============================================================ */
type CountryCtx = {
  country: Country;
  setCountry: (code: string) => void;
  format: (amount: number) => string;
  countries: Country[];
  storeCurrencyCode: string;
  storeCurrencySymbol: string;
};
const CountryContext = createContext<CountryCtx | null>(null);

export function useCountry() {
  const context = useContext(CountryContext);
  if (!context) throw new Error("useCountry must be used within CommerceProvider");
  return context;
}

/* ============================================================
   CART
============================================================ */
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
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CommerceProvider");
  return context;
}

/* ============================================================
   WISHLIST
============================================================ */
type WishCtx = {
  items: Product[];
  has: (id: string) => boolean;
  toggle: (product: Product) => void;
  remove: (id: string) => void;
  count: number;
};
const WishContext = createContext<WishCtx | null>(null);

export function useWishlist() {
  const context = useContext(WishContext);
  if (!context) throw new Error("useWishlist must be used within CommerceProvider");
  return context;
}

/* ============================================================
   PROVIDER
============================================================ */
const LEGACY_CART_KEY = "rwgh.cart.v1";
const WISH_KEY = "rwgh.wishlist.v1";
const COUNTRY_KEY = "rwgh.country.v1";

export function CommerceProvider({ children }: { children: ReactNode }) {
  const [countryCode, setCountryCode] = useState<string>("SA");
  const [storeCurrencyCode, setStoreCurrencyCode] = useState("");
  const [storeCurrencySymbol, setStoreCurrencySymbol] = useState("");

  useEffect(() => {
    const saved = ls.get<string | null>(COUNTRY_KEY, null);
    if (saved) {
      setCountryCode(saved);
      return;
    }

    try {
      const locale = (navigator.language || "").toUpperCase();
      const detected = COUNTRIES.find((candidate) => locale.endsWith("-" + candidate.code));
      if (detected) setCountryCode(detected.code);
    } catch {
      /* locale detection is optional */
    }
  }, []);

  const country = useMemo(
    () => COUNTRIES.find((candidate) => candidate.code === countryCode) || COUNTRIES[1],
    [countryCode],
  );

  const setCountry = useCallback((code: string) => {
    setCountryCode(code);
    ls.set(COUNTRY_KEY, code);
  }, []);

  const format = useCallback(
    (amount: number) => {
      const value = Number.isFinite(amount) ? amount : 0;
      if (storeCurrencyCode && /^[A-Z]{3}$/.test(storeCurrencyCode)) {
        try {
          return new Intl.NumberFormat(undefined, {
            style: "currency",
            currency: storeCurrencyCode,
            currencyDisplay: "symbol",
          }).format(value);
        } catch {
          // Fall through to the Woo-provided symbol.
        }
      }

      const number = value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return storeCurrencySymbol ? `${storeCurrencySymbol} ${number}` : number;
    },
    [storeCurrencyCode, storeCurrencySymbol],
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
    setStoreCurrencyCode(snapshot.currencyCode || "");
    setStoreCurrencySymbol(snapshot.currencySymbol || "");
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

    void getStoreCart({ data: { cartToken: savedToken ?? undefined } })
      .then(applyCartSnapshot)
      .catch((error) => {
        console.error("[cart] Unable to initialize WooCommerce cart:", error);
        if (savedToken) ls.remove(WOO_CART_TOKEN_STORAGE_KEY);
      });
  }, [applyCartSnapshot]);

  const ensureCartToken = useCallback(async (): Promise<string> => {
    if (cartToken) return cartToken;
    const snapshot = await getStoreCart({ data: { cartToken: undefined } });
    applyCartSnapshot(snapshot);
    return snapshot.cartToken;
  }, [applyCartSnapshot, cartToken]);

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
            throw new Error("WooCommerce product ID is invalid.");
          }

          const snapshot = await addStoreCartItem({
            data: {
              cartToken: token,
              productId: requestedId,
              quantity: Math.max(1, Math.floor(qty)),
            },
          });
          applyCartSnapshot(snapshot);
        } catch (error) {
          console.error("[cart] Unable to add item:", error);
        }
      })();
    },
    [applyCartSnapshot, ensureCartToken],
  );

  const remove = useCallback(
    (lineId: string) => {
      if (!cartToken) return;
      void removeStoreCartItem({ data: { cartToken, key: lineId } })
        .then(applyCartSnapshot)
        .catch((error) => console.error("[cart] Unable to remove item:", error));
    },
    [applyCartSnapshot, cartToken],
  );

  const setQty = useCallback(
    (lineId: string, qty: number) => {
      if (!cartToken) return;
      const nextQty = Math.floor(qty);
      if (nextQty <= 0) {
        void removeStoreCartItem({ data: { cartToken, key: lineId } })
          .then(applyCartSnapshot)
          .catch((error) => console.error("[cart] Unable to remove item:", error));
        return;
      }

      void updateStoreCartItem({ data: { cartToken, key: lineId, quantity: nextQty } })
        .then(applyCartSnapshot)
        .catch((error) => console.error("[cart] Unable to update quantity:", error));
    },
    [applyCartSnapshot, cartToken],
  );

  const clear = useCallback(() => {
    if (!cartToken) {
      setLines([]);
      setCartSubtotal(0);
      return;
    }

    void clearStoreCart({ data: { cartToken } })
      .then(applyCartSnapshot)
      .catch((error) => console.error("[cart] Unable to clear cart:", error));
  }, [applyCartSnapshot, cartToken]);

  const count = useMemo(() => lines.reduce((sum, line) => sum + line.qty, 0), [lines]);
  const subtotal = cartSubtotal;

  const [wish, setWish] = useState<Product[]>([]);
  useEffect(() => {
    setWish(ls.get<Product[]>(WISH_KEY, []));
  }, []);
  useEffect(() => {
    ls.set(WISH_KEY, wish);
  }, [wish]);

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
      }}
    >
      <CartContext.Provider
        value={{
          lines,
          count,
          subtotal,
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
