export const CART_TOKEN_STORAGE_KEY = "gt.commerce.cart-token.v2";
const LEGACY_WOO_CART_TOKEN_STORAGE_KEY = "gt.woo.cart-token.v1";

function parseStoredToken(value: string | null): string | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as unknown;
    return typeof parsed === "string" && parsed.length > 0 && parsed.length <= 4096 ? parsed : null;
  } catch {
    return null;
  }
}

export function readCartToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const current = parseStoredToken(window.localStorage.getItem(CART_TOKEN_STORAGE_KEY));
    if (current) return current;

    // One-way local migration only. The old value is an opaque client token and
    // is not treated as a WooCommerce credential by the GARHY backend. If it
    // cannot resolve a native cart, the server safely replaces it on the next
    // initialization attempt.
    const legacy = parseStoredToken(window.localStorage.getItem(LEGACY_WOO_CART_TOKEN_STORAGE_KEY));
    if (!legacy) return null;
    window.localStorage.setItem(CART_TOKEN_STORAGE_KEY, JSON.stringify(legacy));
    window.localStorage.removeItem(LEGACY_WOO_CART_TOKEN_STORAGE_KEY);
    return legacy;
  } catch {
    return null;
  }
}

export function clearCartToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CART_TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_WOO_CART_TOKEN_STORAGE_KEY);
  } catch {
    // Storage is optional. GARHY server-side cart validation remains authoritative.
  }
}

// Compatibility aliases keep the existing UI branch small while the underlying
// runtime is already GARHY-native. New code must use the generic names above.
/** @deprecated use CART_TOKEN_STORAGE_KEY */
export const WOO_CART_TOKEN_STORAGE_KEY = CART_TOKEN_STORAGE_KEY;
/** @deprecated use readCartToken */
export const readWooCartToken = readCartToken;
/** @deprecated use clearCartToken */
export const clearWooCartToken = clearCartToken;
