import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("desktop and mobile product cards render catalog-backed product images", () => {
  const desktopCard = read("src/components/commerce/product-card.tsx");
  const mobileCard = read("src/components/commerce/mobile-reference-product-card.tsx");

  assert.match(desktop, /aria-label=\{arabic \? "فلاتر المنتجات" : "Product filters"\}/);
  assert.match(mobileCard, /src=\{mapped\.image\}/);
  assert.match(desktopCard, /onError=\{\(event\) =>/);
  assert.match(mobileCard, /onError=\{\(event\) =>/);
});

test("product detail gallery supports real media, thumbnails, swipe and safe fallback", () => {
  const gallery = read("src/components/commerce/product-gallery.tsx");
  const detail = read("src/routes/product.$slug.tsx");

  assert.match(gallery, /src=\{currentImage\}/);
  assert.match(gallery, /role="group"/);
  assert.match(gallery, /Previous image/);
  assert.match(gallery, /Next image/);
  assert.match(gallery, /handleTouchEnd/);
  assert.match(gallery, /Product image is not currently available/);
  assert.match(detail, /<ProductGallery images=\{images\} title=\{p\.title\} \/>/);
});

test("catalog results provide working filters and incremental pagination on desktop and mobile", () => {
  const desktop = read("src/components/commerce/desktop-catalog-results.tsx");
  const mobile = read("src/components/commerce/mobile-reference-results.tsx");

  for (const source of [desktop, mobile]) {
    assert.match(source, /getCatalogProducts/);
    assert.match(source, /offset: loadedProducts\.length/);
    assert.match(source, /Load more/);
    assert.match(source, /loadingMore/);
    assert.match(source, /setLoadedProducts/);
  }
  assert.match(desktop, /aria-label=\{arabic \? "Product filters"/);
  assert.match(mobile, /data-reference-mobile-results/);
});
