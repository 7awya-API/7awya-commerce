import { LivingBackdrop } from "@/components/brand/living-masthead";
import { CART_TAGLINE } from "@/lib/brand-taglines";

/** Cart page banner: the living GT next-gen cart over the data-flow scene. */
export function CartHeroArtwork({ label }: { label: string }) {
  return (
    <section aria-label={label} className="mx-auto w-full max-w-7xl px-3 pt-3 sm:px-6 lg:px-8" data-cart-hero>
      <LivingBackdrop
        primarySrc="/assets/gt-hero-flow.webp"
        lines={[CART_TAGLINE]}
        eyebrow={label}
        className="!aspect-auto h-[clamp(150px,42vw,240px)] !max-h-none rounded-3xl border border-white/10 shadow-[0_24px_60px_-34px_rgba(3,18,47,.85)]"
      />
    </section>
  );
}
