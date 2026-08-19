import { Banknote, Factory, Globe2, Sparkles, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

type Capability = {
  key: string;
  Icon: LucideIcon;
  title: string;
  body: string;
};

export function LaunchCapabilities() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const cards: Capability[] = [
    { key: "shipping", Icon: Globe2, ...copy.capabilities.shipping },
    { key: "cod", Icon: Banknote, ...copy.capabilities.cod },
    { key: "offers", Icon: Sparkles, ...copy.capabilities.offers },
    { key: "manufacturing", Icon: Factory, ...copy.capabilities.manufacturing },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="overflow-hidden rounded-[28px] border border-hairline bg-card shadow-sm">
        <div className="border-b border-hairline px-5 py-6 sm:px-7 lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">
              {copy.capabilities.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-2xl font-black tracking-tight sm:text-3xl">
              {copy.capabilities.title}
            </h2>
          </div>
          <p className="mt-3 max-w-xl text-xs leading-6 text-muted-foreground sm:text-sm lg:mt-0">
            {copy.capabilities.subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ key, Icon, title, body }, index) => (
            <article
              key={key}
              className="relative border-b border-hairline p-5 last:border-b-0 sm:border-e sm:[&:nth-child(2n)]:border-e-0 lg:border-b-0 lg:[&:nth-child(2n)]:border-e lg:last:border-e-0"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold">
                  <Icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <span className="text-[9px] font-black tabular-nums tracking-[0.15em] text-muted-foreground/40">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 text-sm font-extrabold leading-5">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
