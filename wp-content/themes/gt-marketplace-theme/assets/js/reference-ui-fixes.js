(() => {
  'use strict';

  const config = window.GT_REFERENCE_UI || {};
  const WISHLIST_KEY = 'gtMarketplace:wishlist';

  function readWishlist() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch (_) {
      return [];
    }
  }

  function writeWishlist(items) {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(items.slice(0, 100)));
    } catch (_) {
      // Optional client enhancement only.
    }
  }

  function makeWishlistButton(id, extraClass = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `gt-wishlist-toggle ${extraClass}`.trim();
    button.dataset.gtWishlistToggle = '';
    button.dataset.productId = String(id);
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', config.labels?.wishlistAdd || 'أضف إلى المفضلة');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19.25 5.4 13a4.45 4.45 0 0 1 6.3-6.3l.3.3.3-.3a4.45 4.45 0 1 1 6.3 6.3Z"></path></svg>';
    return button;
  }

  function injectHomepageWishlist() {
    document.querySelectorAll('.gt-product-card[data-product-id]').forEach((card) => {
      if (card.querySelector('[data-gt-wishlist-toggle]')) return;
      const id = card.dataset.productId;
      const media = card.querySelector('.gt-product-card__media');
      if (!id || !media) return;
      media.after(makeWishlistButton(id));
    });
  }

  function refreshWishlist() {
    const ids = new Set(readWishlist());
    document.querySelectorAll('[data-gt-wishlist-toggle]').forEach((button) => {
      const active = ids.has(String(button.dataset.productId || ''));
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', active ? config.labels?.wishlistRemove || 'إزالة من المفضلة' : config.labels?.wishlistAdd || 'أضف إلى المفضلة');
    });
  }

  function initWishlistDelegation() {
    injectHomepageWishlist();
    refreshWishlist();

    document.addEventListener('click', (event) => {
      const button = event.target.closest?.('[data-gt-wishlist-toggle]');
      if (!(button instanceof HTMLButtonElement)) return;
      event.preventDefault();
      event.stopPropagation();
      const id = String(button.dataset.productId || '');
      if (!id) return;
      const current = readWishlist();
      writeWishlist(current.includes(id) ? current.filter((value) => value !== id) : [id, ...current]);
      refreshWishlist();
    }, true);
  }

  function initPdpWishlist() {
    const id = String(config.currentProductId || '');
    const summary = document.querySelector('.single-product div.product .summary');
    if (!id || !summary || summary.querySelector('.gt-pdp-wishlist')) return;
    const button = makeWishlistButton(id, 'gt-pdp-wishlist');
    const buyNow = summary.querySelector('.gt-buy-now');
    if (buyNow) buyNow.after(button); else summary.append(button);
  }

  function buildDesktopPlpLayout() {
    if (!window.matchMedia('(min-width: 64rem)').matches) return;
    const panel = document.querySelector('[data-gt-filter-panel]');
    const products = document.querySelector('.woocommerce ul.products');
    if (!panel || !products || products.closest('.gt-plp-layout')) return;
    const layout = document.createElement('div');
    layout.className = 'gt-plp-layout';
    products.before(layout);
    layout.append(panel, products);
  }

  function replaceBotIdentity() {
    const launcherImage = document.querySelector('.gt-bot__launcher img');
    const panelImage = document.querySelector('.gt-bot__identity img');
    if (launcherImage && config.botFloat) launcherImage.src = config.botFloat;
    if (panelImage && (config.botImage || config.botFloat)) panelImage.src = config.botImage || config.botFloat;
  }

  function initHeaderWishlistEntry() {
    const disabled = [...document.querySelectorAll('.gt-header-actions button[disabled]')].find((button) => {
      const label = button.querySelector('.gt-header-action__label')?.textContent?.trim() || '';
      return /المفضلة|wishlist/i.test(label);
    });
    if (!disabled) return;
    disabled.disabled = false;
    disabled.removeAttribute('disabled');
    disabled.removeAttribute('aria-disabled');
    disabled.removeAttribute('title');
    disabled.addEventListener('click', () => {
      const ids = readWishlist();
      if (!ids.length) {
        const target = document.querySelector('.woocommerce ul.products, .gt-product-section');
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const url = new URL(config.storeApiProducts || '/wp-json/wc/store/v1/products', window.location.origin);
      url.searchParams.set('include', ids.join(','));
      window.open(url.toString(), '_blank', 'noopener');
    });
  }

  function markHomepageCrossfadeReady() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const apply = () => {
      document.querySelectorAll('.gt-product-card__media .gt-card-gallery').forEach((gallery) => {
        gallery.closest('.gt-product-card')?.classList.add('gt-crossfade-ready');
      });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, { subtree: true, childList: true });
    window.setTimeout(() => observer.disconnect(), 6000);
  }

  initWishlistDelegation();
  initPdpWishlist();
  buildDesktopPlpLayout();
  replaceBotIdentity();
  initHeaderWishlistEntry();
  markHomepageCrossfadeReady();
})();
