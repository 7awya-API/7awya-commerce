import { CheckCircle2, CreditCard, Truck, RotateCw, Headset, Cpu } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const trustItems = [
  {
    key: "authentic",
    icon: CheckCircle2,
    label: {
      en: "Authentic Products",
      ar: "منتجات أصلية",
    },
  },
  {
    key: "secure",
    icon: CreditCard,
    label: {
      en: "Secure Payment",
      ar: "دفع آمن",
    },
  },
  {
    key: "shipping",
    icon: Truck,
    label: {
      en: "Fast Shipping",
      ar: "شحن سريع",
    },
  },
  {
    key: "returns",
    icon: RotateCw,
    label: {
      en: "Easy Returns",
      ar: "إرجاع سهل",
    },
  },
  {
    key: "support",
    icon: Headset,
    label: {
      en: "24/7 Support",
      ar: "دعم 24/7",
    },
  },
  {
    key: "ai",
    icon: Cpu,
    label: {
      en: "AI Recommendations",
      ar: "توصيات الذكاء الاصطناعي",
    },
  },
];

export function TrustSection() {
  const { lang } = useLanguage();

  return (
    <section
      aria-label={lang === "ar" ? "قسم الثقة" : "Trust Section"}
      className="mx-auto max-w-7xl px-6 py-20"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
        {trustItems.map(({ key, icon: Icon, label }) => (
          <div
            key={key}
            className="flex flex-col items-center gap-3 rounded-3xl bg-card px-6 py-8 text-center shadow-soft transition-transform hover:-translate-y-1 hover:shadow-elevated"
            tabIndex={0}
            role="group"
            aria-label={label[lang as "en" | "ar"]}
          >
            <Icon className="h-10 w-10 text-brand" aria-hidden />
            <span className="mt-2 text-lg font-semibold text-foreground">
              {label[lang as "en" | "ar"]}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
