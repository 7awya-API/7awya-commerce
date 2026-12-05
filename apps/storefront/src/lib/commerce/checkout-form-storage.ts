/**
 * Tab-scoped persistence for the checkout address form.
 *
 * sessionStorage is used on purpose: the data survives a refresh or a failed
 * request in the same tab, but is discarded when the tab closes, and it is
 * never sent to any server. All access is guarded because storage can be
 * unavailable (private mode, embedded webviews, quota errors).
 */
export const CHECKOUT_FORM_STORAGE_KEY = "hawiya-store:checkout-form:v1";
const LEGACY_CHECKOUT_FORM_STORAGE_KEY = ["super", "store"].join("-") + ":checkout-form:v1";

export const CHECKOUT_FORM_FIELDS = [
  "email",
  "name",
  "phone",
  "address",
  "city",
  "state",
  "zip",
] as const;

export type CheckoutFormField = (typeof CHECKOUT_FORM_FIELDS)[number];
export type CheckoutFormValues = Record<CheckoutFormField, string>;

const MAX_FIELD_LENGTH = 300;

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Returns only known string fields, trimmed to a safe length; null if nothing saved. */
export function readCheckoutForm(): Partial<CheckoutFormValues> | null {
  const store = storage();
  if (!store) return null;
  try {
    let raw = store.getItem(CHECKOUT_FORM_STORAGE_KEY);
    if (!raw) {
      const legacyRaw = store.getItem(LEGACY_CHECKOUT_FORM_STORAGE_KEY);
      if (legacyRaw) {
        raw = legacyRaw;
        try {
          store.setItem(CHECKOUT_FORM_STORAGE_KEY, legacyRaw);
          store.removeItem(LEGACY_CHECKOUT_FORM_STORAGE_KEY);
        } catch {
          /* Keep the legacy value intact if migration cannot be persisted. */
        }
      }
    }
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const result: Partial<CheckoutFormValues> = {};
    for (const field of CHECKOUT_FORM_FIELDS) {
      const value = (parsed as Record<string, unknown>)[field];
      if (typeof value === "string" && value) result[field] = value.slice(0, MAX_FIELD_LENGTH);
    }
    return Object.keys(result).length ? result : null;
  } catch {
    return null;
  }
}

export function writeCheckoutForm(values: CheckoutFormValues): void {
  const store = storage();
  if (!store) return;
  try {
    const hasContent = CHECKOUT_FORM_FIELDS.some((field) => values[field]?.trim());
    if (!hasContent) {
      store.removeItem(CHECKOUT_FORM_STORAGE_KEY);
      store.removeItem(LEGACY_CHECKOUT_FORM_STORAGE_KEY);
      return;
    }
    const payload: Partial<CheckoutFormValues> = {};
    for (const field of CHECKOUT_FORM_FIELDS) {
      payload[field] = (values[field] ?? "").slice(0, MAX_FIELD_LENGTH);
    }
    store.setItem(CHECKOUT_FORM_STORAGE_KEY, JSON.stringify(payload));
    store.removeItem(LEGACY_CHECKOUT_FORM_STORAGE_KEY);
  } catch {
    /* storage full or blocked: persistence is a convenience only */
  }
}

export function clearCheckoutForm(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(CHECKOUT_FORM_STORAGE_KEY);
    store.removeItem(LEGACY_CHECKOUT_FORM_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
