/**
 * Shopper-facing messages for GARHY commerce failures. The server never
 * forwards database text; it raises `GARHY_COMMERCE:<CODE>` which is mapped
 * here to clear Modern Standard Arabic / English copy.
 */

type Locale = "ar" | "en";

const MESSAGES: Record<string, { ar: string; en: string }> = {
  CART_EMPTY: {
    ar: "السلة فارغة. أضف منتجًا ثم حاول مرة أخرى.",
    en: "Your cart is empty. Add a product and try again.",
  },
  CART_NOT_FOUND: {
    ar: "انتهت صلاحية السلة. حدّث الصفحة وأعد إضافة المنتجات.",
    en: "Your cart session expired. Refresh the page and add the products again.",
  },
  CART_LINE_NOT_FOUND: {
    ar: "هذا المنتج لم يعد موجودًا في السلة.",
    en: "This item is no longer in your cart.",
  },
  INSUFFICIENT_STOCK: {
    ar: "الكمية المطلوبة غير متوفرة حاليًا. قلّل الكمية وحاول مرة أخرى.",
    en: "The requested quantity is not in stock. Reduce the quantity and try again.",
  },
  PRODUCT_UNAVAILABLE: {
    ar: "هذا المنتج غير متاح حاليًا.",
    en: "This product is currently unavailable.",
  },
  PAYMENT_METHOD_UNAVAILABLE: {
    ar: "وسيلة الدفع المختارة غير متاحة لهذا الطلب.",
    en: "The selected payment method is not available for this order.",
  },
  SHIPPING_RATE_REQUIRED: {
    ar: "اختر طريقة الشحن قبل إتمام الطلب.",
    en: "Choose a shipping method before placing the order.",
  },
  SHIPPING_COUNTRY_REQUIRED: {
    ar: "أدخل دولة الشحن قبل إتمام الطلب.",
    en: "Enter the shipping country before placing the order.",
  },
  SHIPPING_RATE_UNAVAILABLE: {
    ar: "طريقة الشحن المختارة غير متاحة لهذا العنوان.",
    en: "The selected shipping method is not available for this address.",
  },
  EMAIL_REQUIRED: { ar: "أدخل بريدًا إلكترونيًا صحيحًا.", en: "Enter a valid email address." },
  INVALID_ADDRESS: {
    ar: "بيانات العنوان غير مكتملة. راجعها وحاول مرة أخرى.",
    en: "The address is incomplete. Review it and try again.",
  },
  CURRENCY_MISMATCH: {
    ar: "لا يمكن جمع منتجات بعملات مختلفة في طلب واحد.",
    en: "Products priced in different currencies cannot be combined in one order.",
  },
  RATE_LIMITED: {
    ar: "طلبات كثيرة خلال وقت قصير. انتظر قليلًا ثم حاول مرة أخرى.",
    en: "Too many requests in a short time. Please wait a moment and try again.",
  },
  COMMERCE_UNAVAILABLE: {
    ar: "تعذّر إكمال العملية الآن. حاول مرة أخرى بعد قليل.",
    en: "We could not complete this right now. Please try again shortly.",
  },
};

export function commerceErrorCode(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const match = /GARHY_COMMERCE:([A-Z_]+)/.exec(message);
  if (match && match[1] && MESSAGES[match[1]]) return match[1];
  if (/too many requests/i.test(message)) return "RATE_LIMITED";
  return "COMMERCE_UNAVAILABLE";
}

export function commerceErrorMessage(error: unknown, locale: Locale): string {
  const entry = MESSAGES[commerceErrorCode(error)] ?? MESSAGES.COMMERCE_UNAVAILABLE!;
  return entry[locale];
}
