(() => {
  'use strict';

  const config = window.gtMarketplaceUx || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

  function makeSeamlessMarquee(container) {
    if (!(container instanceof HTMLElement) || container.dataset.gtMarqueeReady === '1') return;
    const children = [...container.children];
    if (children.length < 3 || reducedMotion) return;

    container.dataset.gtMarqueeReady = '1';
    container.classList.add('gt-seamless-marquee');

    const track = document.createElement('div');
    track.className = 'gt-seamless-marquee__track';
    const original = document.createElement('div');
    original.className = 'gt-seamless-marquee__group';
    const duplicate = document.createElement('div');
    duplicate.className = 'gt-seamless-marquee__group';
    duplicate.setAttribute('aria-hidden', 'true');

    children.forEach((child) => original.append(child));
    [...original.children].forEach((child) => {
      const clone = child.cloneNode(true);
      clone.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach((node) => node.setAttribute('tabindex', '-1'));
      if (clone.matches('a,button,input,select,textarea,[tabindex]')) clone.setAttribute('tabindex', '-1');
      duplicate.append(clone);
    });

    track.append(original, duplicate);
    container.append(track);
  }

  function initializeMarquees() {
    document.querySelectorAll('.gt-discovery-column').forEach((column) => {
      const title = column.querySelector('h2')?.id || '';
      if (!title.includes('brands')) return;
      makeSeamlessMarquee(column.querySelector('.gt-discovery-grid'));
    });

    document.querySelectorAll('.gt-category-links').forEach(makeSeamlessMarquee);
  }

  function getProductIds() {
    return [...new Set(
      [...document.querySelectorAll('.gt-product-card[data-product-id]')]
        .map((card) => Number(card.dataset.productId))
        .filter((id) => Number.isInteger(id) && id > 0)
    )].slice(0, 60);
  }

  async function fetchProducts(ids) {
    if (!ids.length || !config.storeApiProducts) return new Map();
    const url = new URL(config.storeApiProducts, window.location.origin);
    url.searchParams.set('include', ids.join(','));
    url.searchParams.set('per_page', String(Math.min(100, ids.length)));

    try {
      const response = await fetch(url.toString(), { credentials: 'same-origin', headers: { Accept: 'application/json' } });
      if (!response.ok) return new Map();
      const products = await response.json();
      if (!Array.isArray(products)) return new Map();
      return new Map(products.map((product) => [Number(product.id), product]));
    } catch (_) {
      return new Map();
    }
  }

  function cleanText(value) {
    const div = document.createElement('div');
    div.innerHTML = String(value || '');
    return (div.textContent || '').trim();
  }

  function imageUrl(image) {
    return image?.thumbnail || image?.src || '';
  }

  function enhanceGallery(card, product) {
    const media = card.querySelector('.gt-product-card__media');
    if (!(media instanceof HTMLAnchorElement) || !Array.isArray(product?.images)) return;

    const images = product.images.filter((image) => imageUrl(image)).slice(0, 6);
    if (!images.length) return;

    const discount = media.querySelector('.gt-product-card__discount');
    const gallery = document.createElement('span');
    gallery.className = 'gt-card-gallery';
    gallery.setAttribute('aria-hidden', 'true');

    images.forEach((image, index) => {
      const slide = document.createElement('span');
      slide.className = 'gt-card-gallery__slide';
      const img = new Image();
      img.src = imageUrl(image);
      if (image.srcset) img.srcset = image.srcset;
      if (image.sizes) img.sizes = image.sizes;
      img.alt = image.alt || product.name || '';
      img.loading = index === 0 ? 'eager' : 'lazy';
      img.decoding = 'async';
      slide.append(img);
      gallery.append(slide);
    });

    [...media.children].forEach((child) => {
      if (child !== discount) child.remove();
    });
    media.prepend(gallery);

    if (images.length === 1) return;

    const dots = document.createElement('span');
    dots.className = 'gt-card-gallery__dots';
    const dotNodes = images.map((_, index) => {
      const dot = document.createElement('span');
      dot.className = `gt-card-gallery__dot${index === 0 ? ' is-active' : ''}`;
      dots.append(dot);
      return dot;
    });
    media.append(dots);

    let current = 0;
    let startX = 0;
    let deltaX = 0;
    let dragging = false;
    let suppressClick = false;

    const render = (index, animate = true) => {
      current = Math.max(0, Math.min(images.length - 1, index));
      gallery.classList.toggle('is-dragging', !animate);
      const direction = document.documentElement.dir === 'rtl' ? 1 : -1;
      gallery.style.transform = `translate3d(${direction * current * 100}%,0,0)`;
      dotNodes.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === current));
    };

    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      gallery.releasePointerCapture?.(gallery.dataset.pointerId || 0);
      const threshold = Math.min(56, Math.max(28, media.clientWidth * 0.14));
      const rtlFactor = document.documentElement.dir === 'rtl' ? -1 : 1;
      if (Math.abs(deltaX) > threshold) {
        render(current + (deltaX * rtlFactor < 0 ? 1 : -1));
        suppressClick = true;
      } else {
        render(current);
      }
      deltaX = 0;
    };

    media.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      startX = event.clientX;
      deltaX = 0;
      dragging = true;
      gallery.dataset.pointerId = String(event.pointerId);
      gallery.setPointerCapture?.(event.pointerId);
      gallery.classList.add('is-dragging');
    });

    media.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      deltaX = event.clientX - startX;
      if (Math.abs(deltaX) < 4) return;
      const direction = document.documentElement.dir === 'rtl' ? 1 : -1;
      const base = direction * current * 100;
      const dragPercent = (deltaX / Math.max(1, media.clientWidth)) * 100;
      gallery.style.transform = `translate3d(${base + dragPercent}%,0,0)`;
    });

    media.addEventListener('pointerup', finishDrag);
    media.addEventListener('pointercancel', finishDrag);
    media.addEventListener('click', (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, true);

    if (!coarsePointer) {
      media.addEventListener('mouseenter', () => render(1));
      media.addEventListener('mouseleave', () => render(0));
    }
  }

  function discountFromPrices(product) {
    const regular = Number(product?.prices?.regular_price || 0);
    const sale = Number(product?.prices?.sale_price || 0);
    if (!regular || !sale || sale >= regular) return 0;
    return Math.max(1, Math.min(99, Math.round((1 - sale / regular) * 100)));
  }

  function addTruthStrip(card, product) {
    const content = card.querySelector('.gt-product-card__content');
    if (!(content instanceof HTMLElement)) return;

    const facts = [];
    const category = cleanText(product?.categories?.[0]?.name || card.querySelector('.gt-product-card__meta')?.textContent);
    if (category) facts.push(`${config.labels?.category || 'القسم'}: ${category}`);

    const discount = discountFromPrices(product);
    if (discount > 0) facts.push(`${config.labels?.discount || 'خصم'} ${discount}%`);

    if (typeof product?.is_in_stock === 'boolean') {
      facts.push(product.is_in_stock ? (config.labels?.inStock || 'متوفر') : (config.labels?.outOfStock || 'غير متوفر حاليًا'));
    }

    const unique = [...new Set(facts)].filter(Boolean);
    if (!unique.length) return;

    const strip = document.createElement('div');
    strip.className = 'gt-product-card__truth-strip';
    const items = unique.map((fact, index) => {
      const item = document.createElement('span');
      item.className = `gt-product-card__truth-item${index === 0 ? ' is-active' : ''}`;
      item.textContent = fact;
      strip.append(item);
      return item;
    });

    const title = content.querySelector('.gt-product-card__title');
    if (title) title.before(strip); else content.prepend(strip);

    if (items.length < 2 || reducedMotion) return;
    let index = 0;
    window.setInterval(() => {
      if (document.hidden || !card.isConnected) return;
      items[index].classList.remove('is-active');
      index = (index + 1) % items.length;
      items[index].classList.add('is-active');
    }, 2300);
  }

  async function initializeProductCards() {
    const ids = getProductIds();
    const productMap = await fetchProducts(ids);
    if (!productMap.size) return;

    document.querySelectorAll('.gt-product-card[data-product-id]').forEach((card) => {
      const product = productMap.get(Number(card.dataset.productId));
      if (!product) return;
      enhanceGallery(card, product);
      addTruthStrip(card, product);
    });
  }

  initializeMarquees();
  initializeProductCards();
})();
