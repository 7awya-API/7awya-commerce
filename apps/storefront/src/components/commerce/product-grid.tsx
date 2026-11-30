import { ProductCard } from "@/components/commerce/product-card";
import { useLanguage } from "@/hooks/use-language";
import { toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";

export function EmptyProductSlot() {
  return (
    <div
      className="overflow-hidden rounded-[22px] border border-hairline bg-card shadow-sm"
      aria-hidden
    >
      <div className="aspect-square border-b border-hairline bg-surface" />
      <div className="space-y-3 p-4">
        <div className="h-2.5 w-2/5 rounded-full bg-muted" />
        <div className="h-3 w-4/5 rounded-full bg-muted" />
        <div className="h-3 w-3/5 rounded-full bg-muted" />
        <div className="pt-1">
          <div className="h-4 w-1/3 rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({
  products,
  emptySlots = 8,
  priorityCount = 4,
}: {
  products: CatalogProduct[];
  emptySlots?: number;
  priorityCount?: number;
}) {
  const { lang } = useLanguage();

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.length > 0
        ? products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={toProduct(product, lang)}
              gallery={product.gallery_urls}
              priority={index < priorityCount}
            />
          ))
        : Array.from({ length: emptySlots }, (_, index) => <EmptyProductSlot key={index} />)}
    </div>
  );
}
