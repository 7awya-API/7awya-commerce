/**
 * Cart-only artwork. The flying yellow cart illustration lives exclusively in
 * the cart experience; the storefront masthead uses the Hana artwork instead.
 */
export function CartHeroArtwork({ label }: { label: string }) {
  return (
    <div
      className="mx-auto mb-4 w-full max-w-7xl px-3 pt-3 sm:px-6 lg:px-8"
      data-cart-hero-artwork
    >
      <div className="overflow-hidden rounded-[24px] border border-blue-100 bg-[#0b2a6b] shadow-[0_20px_50px_-36px_rgba(23,105,224,.8)]">
        <img
          src="/assets/gt-mobile-header.webp"
          alt={label}
          width={887}
          height={444}
          loading="eager"
          decoding="async"
          draggable={false}
          className="mx-auto block h-auto max-h-[220px] w-full object-contain"
        />
      </div>
    </div>
  );
}
