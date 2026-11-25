/**
 * Hawiya Store campaign lines — short, enticing and deliberately mysterious.
 * Rotated in the living masthead and reused by banners. Keep each under ~60 chars.
 */
export type Tagline = { ar: string; en: string };

export const MASTHEAD_TAGLINES: readonly Tagline[] = [
  {
    ar: "شيءٌ ما يتحرّك هنا… كن أول من يراه.",
    en: "Something is moving here… be the first to see it.",
  },
  {
    ar: "لا نبيع منتجات. نفتح أبوابًا لم تُفتح بعد.",
    en: "We don't sell products. We open doors no one has.",
  },
  {
    ar: "سلة تعرف ما تريده… قبل أن تطلبه.",
    en: "A cart that knows what you want… before you ask.",
  },
  {
    ar: "المستقبل لا يُنتظر. إنه يُضاف إلى السلة.",
    en: "The future isn't awaited. It's added to cart.",
  },
  {
    ar: "ادخل… فما خلف هذه البوابة ليس متجرًا عاديًا.",
    en: "Step in… what lies beyond is no ordinary store.",
  },
] as const;

export const CART_TAGLINE: Tagline = {
  ar: "سلتك ليست قائمة مشتريات… إنها بوابة.",
  en: "Your cart isn't a list… it's a portal.",
};
