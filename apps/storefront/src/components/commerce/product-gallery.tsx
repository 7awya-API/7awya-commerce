import { PackageSearch } from "lucide-react";

/**
 * Neutral product-media placeholder. The storefront intentionally does not
 * fetch or render product photographs while its image-free policy is active.
 */
export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  return (
    <div
      data-product-gallery
      data-image-free-gallery
      data-image-count={images.length}
      aria-label={title}
      className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl border border-hairline bg-surface"
    >
      <PackageSearch className="h-12 w-12 text-muted-foreground/35" aria-hidden />
    </div>
  );
}
