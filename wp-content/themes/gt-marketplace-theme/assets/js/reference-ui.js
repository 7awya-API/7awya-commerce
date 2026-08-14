(() => {
  'use strict';

  const config = window.GT_REFERENCE_UI || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const RECENT_SEARCH_KEY = 'gtMarketplace:recentSearches';
  const WISHLIST_KEY = 'gtMarketplace:wishlist';
  const RECENT_PRODUCTS_KEY = 'gtMarketplace:recentProducts';

  function readList(key) {
    try {
      const value = JSON.parse(window.localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) {
      return [];
    }
  }

  function writeList(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Local persistence is an enhancement only.
    }
  }

  function normalizeText(value) {
    return String(value || '').trim().toLocaleLowerCase(config.locale || undefined);
  }

  function formatStorePrice(product) {
    const prices = product?.prices;
    if (!prices || prices.price === undefined) return '';
    const minor = Number(prices.currency_minor_unit ?? 2);
    const amount = Number(prices.price) / 10 ** minor;
    if (!Number.isFinite(amount)) return '';
    try {
      return new Intl.NumberFormat(config.locale || undefined, {
        style: prices.currency_code ? 'currency' : 'decimal',
        currency: prices.currency_code || undefined,
        maximumFractionDigits: minor,
      }).format(amount);
    } catch (_) {
      return `${prices.currency_prefix || ''}${amount.toFixed(minor)}${prices.currency_suffix || ''}`;
    }
  }

  function makeSuggestionPanel(form) {
    let panel = form.querySelector('[data-gt-search-suggestions]');
    if (panel) return panel;
    panel = document.createElement('div');
    panel.className = 'gt-search-suggestions';
    panel.dataset.gtSearchSuggestions = '';
    panel.hidden = true;
    panel.setAttribute('role', 'listbox');
    form.append(panel);
    return panel;
  }

  function section(title, items, renderItem) {
    if (!items.length) return null;
    const wrapper = document.createElement('section');
    wrapper.className = 'gt-search-suggestions__section';
    const heading = document.createElement('strong');
    heading.textContent = title;
    wrapper.append(heading);
    const list = document.createElement('div');
    list.className = 'gt-search-suggestions__list';
    items.forEach((item) => list.append(renderItem(item)));
    wrapper.append(list);
    return wrapper;
  }

  function linkRow(item, type) {
    const link = document.createElement('a');
    link.className = `gt-search-suggestion gt-search-suggestion--${type}`;
    link.href = item.url;
    if (item.image) {
      const image = new Image();
      image.src = item.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      link.append(image);
    }
    const copy = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = item.name;
    copy.append(name);
    if (item.meta) {
      const meta = document.createElement('small');
      meta.textContent = item.meta;
      copy.append(meta);
    }
    link.append(copy);
    return link;
  }

  function initSearchSuggestions() {
    const form = document.querySelector('.gt-global-search[data-gt-search-form]');
    const input = form?.querySelector('input[type="search"]');
    if (!(form instanceof HTMLFormElement) || !(input instanceof HTMLInputElement)) return;
    const panel = makeSuggestionPanel(form);
    let controller = null;
    let timer = 0;

    const renderLocal = (query) => {
      panel.replaceChildren();
      const normalized = normalizeText(query);
      const categories = (config.categories || []).filter((item) => normalizeText(item.name).includes(normalized)).slice(0, 5);
      const brands = (config.brands || []).filter((item) => normalizeText(item.name).includes(normalized)).slice(0, 5);
      const recent = readList(RECENT_SEARCH_KEY)
        .filter((value) => !normalized || normalizeText(value).includes(normalized))
        .slice(0, 5)
        .map((value) => ({ name: value, url: `${form.action}?s=${encodeURIComponent(value)}&post_type=product` }));

      const recentSection = section(config.labels?.recent || 'Recent', recent, (item) => linkRow(item, 'recent'));
      const categorySection = section(config.labels?.categories || 'Categories', categories, (item) => linkRow(item, 'category'));
      const brandSection = section(config.labels?.brands || 'Brands', brands, (item) => linkRow(item, 'brand'));
      [recentSection, categorySection, brandSection].filter(Boolean).forEach((item) => panel.append(item));
      panel.hidden = panel.childElementCount === 0;
    };

    const fetchProducts = async (query) => {
      if (!config.storeApiProducts || query.trim().length < 2) return [];
      controller?.abort();
      controller = new AbortController();
      const url = new URL(config.storeApiProducts, window.location.origin);
      url.searchParams.set('search', query.trim());
      url.searchParams.set('per_page', '6');
      try {
        const response = await fetch(url.toString(), {
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!response.ok) return [];
        const products = await response.json();
        return Array.isArray(products) ? products : [];
      } catch (error) {
        return error?.name === 'AbortError' ? [] : [];
      }
    };

    const update = () => {
      window.clearTimeout(timer);
      const query = input.value.trim();
      renderLocal(query);
      if (query.length < 2) return;
      timer = window.setTimeout(async () => {
        const products = await fetchProducts(query);
        if (input.value.trim() !== query || !products.length) return;
        const productSection = section(
          config.labels?.products || 'Products',
          products.map((product) => ({
            name: product.name || '',
            url: product.permalink || '#',
            image: product.images?.[0]?.thumbnail || product.images?.[0]?.src || '',
            meta: formatStorePrice(product),
          })),
          (item) => linkRow(item, 'product')
        );
        if (productSection) panel.prepend(productSection);
        panel.hidden = panel.childElementCount === 0;
      }, 180);
    };

    input.addEventListener('focus', update);
    input.addEventListener('input', update);
    form.addEventListener('submit', () => {
      const query = input.value.trim();
      if (!query) return;
      const recent = readList(RECENT_SEARCH_KEY).filter((item) => normalizeText(item) !== normalizeText(query));
      recent.unshift(query);
      writeList(RECENT_SEARCH_KEY, recent.slice(0, 8));
    });
    document.addEventListener('pointerdown', (event) => {
      if (!form.contains(event.target)) panel.hidden = true;
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') panel.hidden = true;
    });
  }

  function enrichMegaMenu() {
    const content = document.querySelector('.gt-mega-menu__content');
    if (!content || content.dataset.gtReferenceEnriched === '1') return;
    content.dataset.gtReferenceEnriched = '1';

    if ((config.brands || []).length) {
      const column = document.createElement('div');
      column.className = 'gt-mega-menu__column gt-mega-menu__column--brands';
      const heading = document.createElement('strong');
      heading.className = 'gt-mega-menu__heading';
      heading.textContent = config.labels?.brands || 'Brands';
      column.append(heading);
      config.brands.slice(0, 8).forEach((brand) => {
        const link = document.createElement('a');
        link.href = brand.url;
        link.textContent = brand.name;
        column.append(link);
      });
      content.append(column);
    }

    if ((config.featured || []).length) {
      const column = document.createElement('div');
      column.className = 'gt-mega-menu__column gt-mega-menu__column--featured';
      const heading = document.createElement('strong');
      heading.className = 'gt-mega-menu__heading';
      heading.textContent = 'Featured';
      column.append(heading);
      config.featured.slice(0, 6).forEach((item) => {
        const link = document.createElement('a');
        link.href = item.url;
        link.textContent = item.label;
        link.dataset.tone = item.tone || '';
        column.append(link);
      });
      content.append(column);
    }
  }

  function initStickyHeader() {
    const header = document.querySelector('[data-gt-global-header]');
    if (!header) return;
    let ticking = false;
    const update = () => {
      header.classList.toggle('is-compact', window.scrollY > 84);
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }

  function initWishlist() {
    const refresh = () => {
      const ids = new Set(readList(WISHLIST_KEY).map(String));
      document.querySelectorAll('[data-gt-wishlist-toggle]').forEach((button) => {
        const active = ids.has(String(button.dataset.productId));
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', active ? config.labels?.wishlistRemove || 'Remove' : config.labels?.wishlistAdd || 'Add');
      });
    };

    document.addEventListener('click', (event) => {
      const button = event.target.closest?.('[data-gt-wishlist-toggle]');
      if (!(button instanceof HTMLButtonElement)) return;
      event.preventDefault();
      const id = String(button.dataset.productId || '');
      if (!id) return;
      const ids = readList(WISHLIST_KEY).map(String);
      const next = ids.includes(id) ? ids.filter((value) => value !== id) : [id, ...ids];
      writeList(WISHLIST_KEY, next.slice(0, 100));
      refresh();
    });
    refresh();
  }

  function initFilterDrawer() {
    const panel = document.querySelector('[data-gt-filter-panel]');
    const open = document.querySelector('[data-gt-filter-open]');
    const close = panel?.querySelector('[data-gt-filter-close]');
    if (!panel || !open) return;
    const setOpen = (value) => {
      panel.classList.toggle('is-open', value);
      open.setAttribute('aria-expanded', String(value));
      document.documentElement.classList.toggle('gt-filter-open', value);
      if (value) close?.focus();
    };
    open.addEventListener('click', () => setOpen(true));
    close?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && panel.classList.contains('is-open')) setOpen(false);
    });
  }

  async function fetchProductsByIds(ids) {
    if (!config.storeApiProducts || !ids.length) return [];
    const url = new URL(config.storeApiProducts, window.location.origin);
    url.searchParams.set('include', ids.join(','));
    url.searchParams.set('per_page', String(Math.min(20, ids.length)));
    try {
      const response = await fetch(url.toString(), { credentials: 'same-origin', headers: { Accept: 'application/json' } });
      if (!response.ok) return [];
      const products = await response.json();
      if (!Array.isArray(products)) return [];
      const map = new Map(products.map((item) => [String(item.id), item]));
      return ids.map((id) => map.get(String(id))).filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  function renderMiniProduct(product) {
    const article = document.createElement('article');
    article.className = 'gt-reference-mini-card';
    const link = document.createElement('a');
    link.href = product.permalink || '#';
    const imageUrl = product.images?.[0]?.thumbnail || product.images?.[0]?.src || '';
    if (imageUrl) {
      const image = new Image();
      image.src = imageUrl;
      image.alt = product.name || '';
      image.loading = 'lazy';
      image.decoding = 'async';
      link.append(image);
    }
    const title = document.createElement('strong');
    title.textContent = product.name || '';
    link.append(title);
    const price = document.createElement('span');
    price.textContent = formatStorePrice(product);
    link.append(price);
    article.append(link);
    return article;
  }

  async function initRecentlyViewed() {
    const currentId = String(config.currentProductId || '');
    const stored = readList(RECENT_PRODUCTS_KEY).map(String).filter(Boolean);
    const beforeCurrent = stored.filter((id) => id !== currentId).slice(0, 12);
    const sections = [...document.querySelectorAll('[data-gt-recently-viewed]')];
    if (sections.length && beforeCurrent.length) {
      const products = await fetchProductsByIds(beforeCurrent);
      if (products.length) {
        sections.forEach((section) => {
          const rail = section.querySelector('[data-gt-recently-viewed-rail]');
          if (!rail) return;
          rail.replaceChildren(...products.map(renderMiniProduct));
          section.hidden = false;
        });
      }
    }
    if (currentId) writeList(RECENT_PRODUCTS_KEY, [currentId, ...beforeCurrent].slice(0, 24));
  }

  async function enhanceWooLoopImages() {
    if (!config.storeApiProducts) return;
    const cards = [...document.querySelectorAll('.woocommerce ul.products li.product')];
    const records = cards
      .map((card) => {
        const button = card.querySelector('[data-product_id]');
        const match = [...card.classList].find((name) => /^post-\d+$/.test(name));
        const id = button?.dataset.product_id || match?.replace('post-', '') || '';
        return { card, id: String(id) };
      })
      .filter((record) => record.id);
    if (!records.length) return;
    const products = await fetchProductsByIds([...new Set(records.map((record) => record.id))].slice(0, 60));
    const map = new Map(products.map((product) => [String(product.id), product]));

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries, instance) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.querySelectorAll('img[data-gt-secondary-src]').forEach((image) => {
                image.src = image.dataset.gtSecondarySrc;
                image.removeAttribute('data-gt-secondary-src');
              });
              instance.unobserve(entry.target);
            });
          },
          { rootMargin: '240px' }
        )
      : null;

    records.forEach(({ card, id }) => {
      const product = map.get(id);
      const images = product?.images || [];
      if (images.length < 2 || card.dataset.gtImagesReady === '1') return;
      const anchor = card.querySelector('a.woocommerce-LoopProduct-link');
      const primary = anchor?.querySelector('img');
      if (!anchor || !primary) return;
      card.dataset.gtImagesReady = '1';
      const stack = document.createElement('span');
      stack.className = 'gt-loop-image-stack';
      primary.replaceWith(stack);
      primary.classList.add('gt-loop-image-stack__primary');
      stack.append(primary);
      const secondary = new Image();
      secondary.className = 'gt-loop-image-stack__secondary';
      secondary.dataset.gtSecondarySrc = images[1].thumbnail || images[1].src || '';
      secondary.alt = images[1].alt || product.name || '';
      secondary.loading = 'lazy';
      secondary.decoding = 'async';
      stack.append(secondary);
      const dots = document.createElement('span');
      dots.className = 'gt-loop-image-stack__dots';
      dots.innerHTML = '<i class="is-active"></i><i></i>';
      stack.append(dots);
      observer?.observe(stack);
      if (!observer) {
        secondary.src = secondary.dataset.gtSecondarySrc;
        secondary.removeAttribute('data-gt-secondary-src');
      }

      let startX = 0;
      let deltaX = 0;
      let dragging = false;
      let suppressClick = false;
      stack.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse') return;
        startX = event.clientX;
        deltaX = 0;
        dragging = true;
      });
      stack.addEventListener('pointermove', (event) => {
        if (!dragging) return;
        deltaX = event.clientX - startX;
      });
      stack.addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false;
        if (Math.abs(deltaX) > 28) {
          card.classList.toggle('is-secondary');
          suppressClick = true;
          const active = card.classList.contains('is-secondary') ? 1 : 0;
          dots.querySelectorAll('i').forEach((dot, index) => dot.classList.toggle('is-active', index === active));
        }
      });
      anchor.addEventListener(
        'click',
        (event) => {
          if (!suppressClick) return;
          event.preventDefault();
          suppressClick = false;
        },
        true
      );
    });
  }

  function initFbtTotal() {
    document.querySelectorAll('[data-gt-fbt-form]').forEach((form) => {
      const summary = form.querySelector('.gt-fbt__summary');
      const output = form.querySelector('[data-gt-fbt-total]');
      if (!summary || !output) return;
      const update = () => {
        let total = Number(summary.dataset.basePrice || 0);
        form.querySelectorAll('input[data-price]:checked').forEach((input) => {
          total += Number(input.dataset.price || 0);
        });
        try {
          output.textContent = new Intl.NumberFormat(config.locale || undefined, {
            style: config.currency ? 'currency' : 'decimal',
            currency: config.currency || undefined,
          }).format(total);
        } catch (_) {
          output.textContent = total.toFixed(2);
        }
      };
      form.addEventListener('change', update);
      update();
    });
  }

  function initStickyPdpCta() {
    if (!document.body.classList.contains('single-product')) return;
    const form = document.querySelector('form.cart');
    const original = form?.querySelector('.single_add_to_cart_button');
    if (!form || !(original instanceof HTMLButtonElement)) return;
    const sticky = document.createElement('div');
    sticky.className = 'gt-pdp-sticky-cta';
    sticky.innerHTML = '<button type="button"></button>';
    const button = sticky.querySelector('button');
    button.textContent = original.textContent?.trim() || 'Add to cart';
    button.addEventListener('click', () => {
      if (original.disabled) {
        form.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      original.click();
    });
    document.body.append(sticky);
    const observer = new IntersectionObserver((entries) => {
      sticky.classList.toggle('is-visible', !entries[0]?.isIntersecting);
    }, { threshold: 0.25 });
    observer.observe(form);
  }

  function initNativeRails() {
    document.querySelectorAll('[data-gt-native-rail]').forEach((rail) => {
      rail.addEventListener('wheel', (event) => {
        if (coarsePointer || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        if (Math.abs(event.deltaY) < 8) return;
        event.preventDefault();
        rail.scrollBy({ left: event.deltaY, behavior: reducedMotion ? 'auto' : 'smooth' });
      }, { passive: false });
    });
  }

  initSearchSuggestions();
  enrichMegaMenu();
  initStickyHeader();
  initWishlist();
  initFilterDrawer();
  initFbtTotal();
  initStickyPdpCta();
  initNativeRails();
  enhanceWooLoopImages();
  initRecentlyViewed();
})();
