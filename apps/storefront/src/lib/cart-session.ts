export const WOO_CART_TOKEN_STORAGE_KEY = "gt.woo.cart-token.v1";

export function readWooCartToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(WOO_CART_TOKEN_STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as unknown;
    return typeof parsed === "string" && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function clearWooCartToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(WOO_CART_TOKEN_STORAGE_KEY);
  } catch {
    // Storage is an optimization only; WooCommerce remains authoritative.
  }
}
