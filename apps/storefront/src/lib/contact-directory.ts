export type ContactDepartment = {
  key:
    | "finance"
    | "founder"
    | "abuse"
    | "careers"
    | "noreply"
    | "privacy"
    | "support"
    | "security"
    | "business"
    | "legal"
    | "partnerships"
    | "notifications";
  email: string;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  systemOnly?: boolean;
};

export const PRIMARY_PHONE_E164 = "+201222339088";
export const PRIMARY_PHONE_DISPLAY = "+20 122 233 9088";
export const PRIMARY_WHATSAPP = "201222339088";

export const CONTACT_DEPARTMENTS: ContactDepartment[] = [
  {
    key: "finance",
    email: "finance@garhy.ai",
    title: { ar: "المالية والحسابات", en: "Finance & Accounts" },
    description: {
      ar: "الفواتير والمدفوعات والمطابقات والحسابات المالية.",
      en: "Billing, payments, reconciliations and finance matters.",
    },
  },
  {
    key: "founder",
    email: "founder@garhy.ai",
    title: { ar: "مكتب المؤسس", en: "Founder Office" },
    description: {
      ar: "المراسلات التنفيذية والاستراتيجية — أحمد عاطف علي سالم الجارحي (أحمد الجارحي).",
      en: "Executive and strategic correspondence — Ahmed Atef Ali Salem El Garhy (Ahmed El Garhy).",
    },
  },
  {
    key: "abuse",
    email: "abuse@garhy.ai",
    title: { ar: "الإبلاغ عن إساءة", en: "Abuse Reports" },
    description: {
      ar: "الاحتيال والانتحال وإساءة الاستخدام والمحتوى المحظور.",
      en: "Fraud, impersonation, misuse and prohibited content reports.",
    },
  },
  {
    key: "careers",
    email: "careers@garhy.ai",
    title: { ar: "الوظائف والمواهب", en: "Careers & Talent" },
    description: {
      ar: "فرص العمل وطلبات التوظيف والتواصل مع فريق المواهب.",
      en: "Open roles, applications and talent-team correspondence.",
    },
  },
  {
    key: "noreply",
    email: "noreply@garhy.ai",
    title: { ar: "رسائل النظام", en: "System Mail" },
    description: {
      ar: "هوية إرسال آلي للنظام؛ لا تعتمد عليها للحصول على دعم بشري.",
      en: "Automated system sender; do not rely on it for human support.",
    },
    systemOnly: true,
  },
  {
    key: "privacy",
    email: "privacy@garhy.ai",
    title: { ar: "الخصوصية والبيانات", en: "Privacy & Data" },
    description: {
      ar: "طلبات الخصوصية وحقوق البيانات والاستفسارات المرتبطة بها.",
      en: "Privacy requests, data rights and related inquiries.",
    },
  },
  {
    key: "support",
    email: "support@garhy.ai",
    title: { ar: "دعم العملاء", en: "Customer Support" },
    description: {
      ar: "مساعدة العملاء والدعم التقني ومتابعة الطلبات.",
      en: "Customer assistance, technical support and order follow-up.",
    },
  },
  {
    key: "security",
    email: "security@garhy.ai",
    title: { ar: "الأمن السيبراني", en: "Cybersecurity" },
    description: {
      ar: "الإفصاح المسؤول عن الثغرات والحوادث والمخاطر الأمنية.",
      en: "Responsible disclosure, incidents and security concerns.",
    },
  },
  {
    key: "business",
    email: "business@garhy.ai",
    title: { ar: "الأعمال", en: "Business" },
    description: {
      ar: "الخدمات المؤسسية والعروض والفرص والتواصل التجاري.",
      en: "Corporate services, proposals and commercial opportunities.",
    },
  },
  {
    key: "legal",
    email: "legal@garhy.ai",
    title: { ar: "الشؤون القانونية", en: "Legal" },
    description: {
      ar: "الإشعارات القانونية والعقود والمراسلات الرسمية.",
      en: "Legal notices, contracts and formal correspondence.",
    },
  },
  {
    key: "partnerships",
    email: "partnerships@garhy.ai",
    title: { ar: "الشراكات", en: "Partnerships" },
    description: {
      ar: "الشراكات الاستراتيجية والتكاملات وفرص التعاون.",
      en: "Strategic partnerships, integrations and collaboration.",
    },
  },
  {
    key: "notifications",
    email: "notifications@garhy.ai",
    title: { ar: "الإشعارات الآلية", en: "Automated Notifications" },
    description: {
      ar: "هوية الإشعارات والتنبيهات الصادرة تلقائيًا من خدمات GARHY TECH.",
      en: "Automated alerts and notification sender for GARHY TECH services.",
    },
    systemOnly: true,
  },
];
