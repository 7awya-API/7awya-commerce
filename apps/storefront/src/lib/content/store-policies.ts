/**
 * HΛW¥Λ × GΛRH¥ TΞCH public store policies (Arabic: Simplified MSA / English).
 * Business terms (return window, contact routes) are centralized here so the
 * store team can revise them in one place. Every statement reflects how the
 * platform actually operates today: USD settlement, cash on delivery only,
 * shipping calculated per country at checkout, no stored card data.
 */

export type PolicySlug = "privacy" | "terms" | "returns" | "shipping" | "faq";

export type PolicySection = { heading: string; body: string[] };

export type PolicyPage = {
  slug: PolicySlug;
  title: string;
  summary: string;
  sections: PolicySection[];
};

export const POLICY_SLUGS: PolicySlug[] = ["shipping", "returns", "faq", "terms", "privacy"];

export const POLICY_LAST_UPDATED = "2026-11-18";
export const RETURN_WINDOW_DAYS = 14;
export const SUPPORT_EMAIL = "support@garhy.ai";
export const PRIVACY_EMAIL = "privacy@garhy.ai";
export const LEGAL_EMAIL = "legal@garhy.ai";

const AR: Record<PolicySlug, PolicyPage> = {
  shipping: {
    slug: "shipping",
    title: "سياسة الشحن والتوصيل",
    summary: "كيف تُحسب تكلفة الشحن ومتى يصلك طلبك.",
    sections: [
      {
        heading: "مناطق الشحن",
        body: [
          "نوفّر الشحن المحلي والدولي للأسواق المفعّلة في المتجر. تظهر لك طرق الشحن المتاحة تلقائيًا بعد إدخال عنوان التوصيل في صفحة إتمام الطلب.",
          "إذا لم تظهر أي طريقة شحن لعنوانك، فهذا يعني أن التوصيل إلى هذه الدولة غير مفعّل حاليًا.",
        ],
      },
      {
        heading: "تكلفة الشحن",
        body: [
          "تُحسب تكلفة الشحن حسب الدولة وطريقة الشحن المختارة، وتُعرض بوضوح قبل تأكيد الطلب ضمن إجمالي المبلغ.",
          "جميع الأسعار بالدولار الأمريكي (USD). أي عرض بعملة محلية هو تحويل تقريبي للعرض فقط.",
        ],
      },
      {
        heading: "مدة التوصيل",
        body: [
          "تظهر المدة التقديرية لكل طريقة شحن بجوارها عند الاختيار. المدد تقديرية وقد تتأثر بالإجراءات الجمركية أو الظروف الخارجة عن إرادتنا.",
          "نرسل إليك تحديثًا عند تأكيد الطلب وعند شحنه.",
        ],
      },
      {
        heading: "الرسوم الجمركية",
        body: [
          "في الشحن الدولي قد تفرض بعض الدول رسومًا جمركية أو ضرائب استيراد يتحملها المستلم وفق أنظمة بلده، ما لم يُذكر خلاف ذلك عند إتمام الطلب.",
        ],
      },
    ],
  },
  returns: {
    slug: "returns",
    title: "سياسة الإرجاع والاستبدال",
    summary: `يمكنك طلب إرجاع المنتج خلال ${RETURN_WINDOW_DAYS} يومًا من تاريخ الاستلام وفق الشروط التالية.`,
    sections: [
      {
        heading: "مدة الإرجاع",
        body: [
          `يحق لك طلب الإرجاع أو الاستبدال خلال ${RETURN_WINDOW_DAYS} يومًا من تاريخ استلام الطلب.`,
        ],
      },
      {
        heading: "شروط قبول الإرجاع",
        body: [
          "أن يكون المنتج بحالته الأصلية، غير مستخدم، وبتغليفه وملحقاته الكاملة.",
          "لا تُقبل إعادة المنتجات الشخصية أو الصحية بعد فتح تغليفها، ولا المنتجات المصنّعة حسب الطلب، إلا إذا وصلت تالفة أو مخالفة للوصف.",
        ],
      },
      {
        heading: "المنتج التالف أو المخالف",
        body: [
          "إذا وصلك منتج تالف أو مختلف عن الوصف، تواصل معنا خلال 48 ساعة من الاستلام مع صور توضح المشكلة، ونتحمل في هذه الحالة تكلفة الإرجاع.",
        ],
      },
      {
        heading: "طريقة طلب الإرجاع",
        body: [
          `راسلنا على ${SUPPORT_EMAIL} مع رقم الطلب وسبب الإرجاع، وسنرد عليك بتعليمات الإرجاع.`,
          "بعد استلام المنتج وفحصه يُعاد المبلغ بالطريقة المتفق عليها خلال 14 يوم عمل. في طلبات الدفع عند الاستلام يُتفق معك على وسيلة الاسترداد.",
        ],
      },
    ],
  },
  faq: {
    slug: "faq",
    title: "الأسئلة الشائعة",
    summary: "إجابات سريعة عن الطلبات والدفع والشحن.",
    sections: [
      {
        heading: "ما العملة المستخدمة في المتجر؟",
        body: [
          "جميع الأسعار والمدفوعات بالدولار الأمريكي (USD). يمكنك اختيار دولتك لعرض الأسعار تقريبيًا بعملتك المحلية، لكن المبلغ النهائي يُحسب بالدولار.",
        ],
      },
      {
        heading: "ما طرق الدفع المتاحة؟",
        body: [
          "حاليًا الدفع عند الاستلام للطلبات والأسواق المؤهلة. ستُضاف وسائل دفع إلكترونية بعد اعتمادها رسميًا، وستظهر تلقائيًا في صفحة إتمام الطلب.",
        ],
      },
      {
        heading: "كيف أتابع طلبي؟",
        body: [
          "بعد إتمام الطلب يصلك بريد تأكيد برقم الطلب، ويمكنك متابعة حالته من صفحة «طلباتي» في حسابك.",
        ],
      },
      {
        heading: "هل يمكنني تعديل الطلب أو إلغاؤه؟",
        body: [`نعم قبل شحنه. راسلنا على ${SUPPORT_EMAIL} مع رقم الطلب في أقرب وقت.`],
      },
      {
        heading: "كيف أتواصل مع الدعم؟",
        body: [
          `عبر صفحة «تواصل معنا» أو البريد ${SUPPORT_EMAIL}، أو اسأل مساعدة المتجر HANA Market داخل الموقع.`,
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "الشروط والأحكام",
    summary: "الشروط التي تنظّم استخدامك لمتجر HΛW¥Λ × GΛRH¥ TΞCH والشراء منه.",
    sections: [
      {
        heading: "التعريف",
        body: [
          "متجر HΛW¥Λ × GΛRH¥ TΞCH منصة تجارة إلكترونية تديرها GARHY TECH. باستخدامك المتجر أو إتمام طلب فإنك توافق على هذه الشروط.",
        ],
      },
      {
        heading: "الأسعار والتوفر",
        body: [
          "الأسعار بالدولار الأمريكي (USD) وتشمل ما يُذكر صراحةً فقط. يتأكد السعر والتوفر النهائيان عند إتمام الطلب.",
          "نحتفظ بحق إلغاء أي طلب في حال خطأ واضح في السعر أو عدم توفر المخزون، مع إبلاغك فورًا.",
        ],
      },
      {
        heading: "الطلبات",
        body: [
          "يُعد الطلب مقبولًا بعد تأكيده من فريق المتجر. تصلك رسالة تأكيد برقم الطلب.",
          "يجب أن تكون بيانات العنوان والتواصل صحيحة؛ لا نتحمل تأخر التوصيل الناتج عن بيانات غير صحيحة.",
        ],
      },
      {
        heading: "الحساب والاستخدام",
        body: [
          "أنت مسؤول عن سرية بيانات حسابك. يُمنع استخدام المتجر لأي نشاط مخالف للأنظمة أو لإرسال طلبات وهمية.",
        ],
      },
      {
        heading: "التواصل والتعديلات",
        body: [
          `قد نحدّث هذه الشروط، ويظهر تاريخ آخر تحديث أعلى الصفحة. للاستفسارات القانونية: ${LEGAL_EMAIL}.`,
        ],
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "سياسة الخصوصية",
    summary: "ما البيانات التي نجمعها وكيف نحميها.",
    sections: [
      {
        heading: "البيانات التي نجمعها",
        body: [
          "الاسم والبريد الإلكتروني ورقم الهاتف وعنوان التوصيل عند إتمام الطلب أو إنشاء حساب.",
          "بيانات تقنية ضرورية لتشغيل المتجر وحمايته، مثل نوع المتصفح وعنوان IP لأغراض الأمان ومنع إساءة الاستخدام.",
        ],
      },
      {
        heading: "كيف نستخدمها",
        body: [
          "لتنفيذ طلبك وتوصيله والتواصل معك بشأنه، ولتحسين خدمة المتجر وحمايته.",
          "لا نبيع بياناتك الشخصية لأي طرف.",
        ],
      },
      {
        heading: "المشاركة مع أطراف أخرى",
        body: [
          "نشارك الحد الأدنى من البيانات اللازمة فقط مع شركات الشحن لتوصيل الطلب، ومع مزودي البنية التقنية الذين يستضيفون المتجر.",
        ],
      },
      {
        heading: "حماية البيانات",
        body: ["تُنقل البيانات عبر اتصال مشفر (HTTPS)، ولا نخزّن بيانات بطاقات الدفع على خوادمنا."],
      },
      {
        heading: "حقوقك",
        body: [`يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بمراسلتنا على ${PRIVACY_EMAIL}.`],
      },
    ],
  },
};

const EN: Record<PolicySlug, PolicyPage> = {
  shipping: {
    slug: "shipping",
    title: "Shipping & Delivery Policy",
    summary: "How shipping is calculated and when your order arrives.",
    sections: [
      {
        heading: "Shipping areas",
        body: [
          "We ship locally and internationally to markets enabled in the store. Available shipping methods appear automatically after you enter your delivery address at checkout.",
          "If no shipping method appears for your address, delivery to that country is not enabled yet.",
        ],
      },
      {
        heading: "Shipping cost",
        body: [
          "Shipping is calculated by country and the selected method, and is shown clearly in the order total before you confirm.",
          "All prices are in US dollars (USD). Any local-currency display is an approximate conversion for reference only.",
        ],
      },
      {
        heading: "Delivery time",
        body: [
          "Each shipping method shows its estimated delivery time. Estimates may be affected by customs or circumstances beyond our control.",
          "We notify you when your order is confirmed and when it ships.",
        ],
      },
      {
        heading: "Customs duties",
        body: [
          "For international shipments, some countries charge import duties or taxes payable by the recipient under local law, unless stated otherwise at checkout.",
        ],
      },
    ],
  },
  returns: {
    slug: "returns",
    title: "Returns & Exchanges Policy",
    summary: `You can request a return within ${RETURN_WINDOW_DAYS} days of delivery under the conditions below.`,
    sections: [
      {
        heading: "Return window",
        body: [
          `You may request a return or exchange within ${RETURN_WINDOW_DAYS} days of receiving your order.`,
        ],
      },
      {
        heading: "Eligibility",
        body: [
          "Items must be unused, in original condition, with complete packaging and accessories.",
          "Personal-care or hygiene items with opened packaging and made-to-order items cannot be returned unless they arrive damaged or not as described.",
        ],
      },
      {
        heading: "Damaged or incorrect items",
        body: [
          "If an item arrives damaged or different from its description, contact us within 48 hours of delivery with photos, and we will cover the return cost.",
        ],
      },
      {
        heading: "How to request a return",
        body: [
          `Email ${SUPPORT_EMAIL} with your order number and the reason for the return, and we will send return instructions.`,
          "After we receive and inspect the item, the refund is issued within 14 business days. For cash-on-delivery orders we agree the refund method with you.",
        ],
      },
    ],
  },
  faq: {
    slug: "faq",
    title: "Frequently Asked Questions",
    summary: "Quick answers about orders, payment and shipping.",
    sections: [
      {
        heading: "Which currency does the store use?",
        body: [
          "All prices and payments are in US dollars (USD). You can choose your country to see approximate prices in your local currency, but the final amount is charged in USD.",
        ],
      },
      {
        heading: "Which payment methods are available?",
        body: [
          "Currently cash on delivery for eligible orders and markets. Online payment methods will be added once officially approved and will appear automatically at checkout.",
        ],
      },
      {
        heading: "How do I track my order?",
        body: [
          "After checkout you receive a confirmation email with your order number, and you can follow its status under My Orders in your account.",
        ],
      },
      {
        heading: "Can I change or cancel my order?",
        body: [
          `Yes, before it ships. Email ${SUPPORT_EMAIL} with your order number as soon as possible.`,
        ],
      },
      {
        heading: "How do I contact support?",
        body: [
          `Use the Contact page, email ${SUPPORT_EMAIL}, or ask the HANA Market assistant on the site.`,
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms & Conditions",
    summary: "The terms that govern your use of and purchases from HΛW¥Λ × GΛRH¥ TΞCH.",
    sections: [
      {
        heading: "About",
        body: [
          "HΛW¥Λ × GΛRH¥ TΞCH is an e-commerce platform operated by GARHY TECH. By using the store or placing an order, you agree to these terms.",
        ],
      },
      {
        heading: "Prices & availability",
        body: [
          "Prices are in US dollars (USD) and include only what is stated explicitly. Final price and availability are confirmed at checkout.",
          "We may cancel an order in case of an obvious pricing error or unavailable stock, and will notify you immediately.",
        ],
      },
      {
        heading: "Orders",
        body: [
          "An order is accepted once confirmed by the store team. You will receive a confirmation with your order number.",
          "Address and contact details must be accurate; we are not responsible for delays caused by incorrect details.",
        ],
      },
      {
        heading: "Accounts & acceptable use",
        body: [
          "You are responsible for keeping your account credentials confidential. Using the store for unlawful activity or fake orders is prohibited.",
        ],
      },
      {
        heading: "Contact & changes",
        body: [
          `We may update these terms; the last-updated date appears at the top of the page. Legal inquiries: ${LEGAL_EMAIL}.`,
        ],
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "What data we collect and how we protect it.",
    sections: [
      {
        heading: "Data we collect",
        body: [
          "Your name, email, phone number and delivery address when you place an order or create an account.",
          "Technical data needed to operate and secure the store, such as browser type and IP address for security and abuse prevention.",
        ],
      },
      {
        heading: "How we use it",
        body: [
          "To fulfil and deliver your order, communicate with you about it, and improve and protect the store.",
          "We never sell your personal data.",
        ],
      },
      {
        heading: "Sharing",
        body: [
          "We share only the minimum data required with shipping carriers to deliver your order, and with the infrastructure providers that host the store.",
        ],
      },
      {
        heading: "Security",
        body: [
          "Data is transmitted over encrypted HTTPS, and we do not store payment card data on our servers.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          `You can request access to, correction of, or deletion of your data by emailing ${PRIVACY_EMAIL}.`,
        ],
      },
    ],
  },
};

export function isPolicySlug(value: string): value is PolicySlug {
  return (POLICY_SLUGS as string[]).includes(value);
}

export function getPolicy(slug: PolicySlug, lang: "ar" | "en"): PolicyPage {
  return (lang === "ar" ? AR : EN)[slug];
}

export function policyLinks(lang: "ar" | "en"): Array<{ slug: PolicySlug; title: string }> {
  return POLICY_SLUGS.map((slug) => ({ slug, title: getPolicy(slug, lang).title }));
}
