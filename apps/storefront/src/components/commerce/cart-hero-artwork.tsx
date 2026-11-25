import { LivingBackdrop } from "@/components/brand/living-masthead";
import { CART_TAGLINE } from "@/lib/brand-taglines";

/** Cart page banner: the native Hawiya scene. The eyebrow is always the English brand name. */
export function CartHeroArtwork({ label: _label }: { label: string }) {
  return (
    <section
      aria-label="Hawiya Store"
      className="mx-auto w-full max-w-7xl px-3 pt-3 sm:px-6 lg:px-8"
      data-cart-hero
    >
      <LivingBackdrop
        lines={[CART_TAGLINE]}
        eyebrow="Hawiya Store"
        className="!aspect-auto h-[clamp(120px,34vw,210px)] !max-h-none rounded-3xl border border-white/10 shadow-[0_24px_60px_-34px_rgba(3,18,47,.85)]"
      />
    </section>
  );
}
