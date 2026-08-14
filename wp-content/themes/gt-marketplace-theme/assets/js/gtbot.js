(() => {
  'use strict';

  const root = document.querySelector('[data-gt-bot]');
  const config = window.GT_BOT_CONFIG || {};
  if (!root) return;

  const launcher = root.querySelector('[data-gt-bot-launcher]');
  const panel = root.querySelector('[data-gt-bot-panel]');
  const closeButton = root.querySelector('[data-gt-bot-close]');
  const conversation = root.querySelector('[data-gt-bot-conversation]');
  const products = root.querySelector('[data-gt-bot-products]');
  const actions = root.querySelector('[data-gt-bot-actions]');
  const form = root.querySelector('[data-gt-bot-form]');
  const input = root.querySelector('[data-gt-bot-input]');
  const submit = root.querySelector('[data-gt-bot-submit]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const assistantEndpoint = config.adapters?.assistant || config.endpoint || '';
  const productsEndpoint = config.adapters?.products || '';
  let pending = false;

  function setViewportHeight() {
    const height = window.visualViewport?.height || window.innerHeight;
    root.style.setProperty('--gt-bot-viewport-height', `${Math.round(height)}px`);
  }

  function openPanel() {
    if (!(panel instanceof HTMLElement) || !(launcher instanceof HTMLElement)) return;
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    panel.classList.add('is-opening');
    setViewportHeight();
    window.setTimeout(() => panel.classList.remove('is-opening'), reducedMotion ? 0 : 220);
    window.setTimeout(() => input?.focus({ preventScroll: true }), 20);
  }

  function closePanel() {
    if (!(panel instanceof HTMLElement) || !(launcher instanceof HTMLElement)) return;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus({ preventScroll: true });
  }

  function appendMessage(text, role = 'assistant', loading = false) {
    if (!(conversation instanceof HTMLElement) || !text) return null;
    const item = document.createElement('div');
    item.className = `gt-bot__message gt-bot__message--${role}${loading ? ' gt-bot__message--loading' : ''}`;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    item.append(paragraph);
    conversation.append(item);
    conversation.scrollTop = conversation.scrollHeight;
    return item;
  }

  function formatStorePrice(product) {
    const prices = product?.prices;
    if (!prices?.price) return '';
    const minor = Number(prices.currency_minor_unit ?? 2);
    const raw = Number(prices.price);
    if (!Number.isFinite(raw)) return '';
    const amount = raw / (10 ** minor);
    try {
      return new Intl.NumberFormat(config.locale || document.documentElement.lang || undefined, {
        style: 'currency',
        currency: prices.currency_code || 'USD',
        maximumFractionDigits: minor,
      }).format(amount);
    } catch (_) {
      return `${amount.toFixed(minor)} ${prices.currency_code || ''}`.trim();
    }
  }

  function normalizeStoreProduct(product) {
    if (!product?.id || !product?.name || !product?.permalink) return null;
    return {
      id: Number(product.id),
      name: String(product.name),
      url: String(product.permalink),
      image: product.images?.[0]?.thumbnail || product.images?.[0]?.src || '',
      price: formatStorePrice(product),
      available: product.is_in_stock !== false,
    };
  }

  function renderProducts(items) {
    if (!(products instanceof HTMLElement)) return;
    products.replaceChildren();
    if (!Array.isArray(items) || items.length === 0) {
      products.hidden = true;
      return;
    }

    items.slice(0, 6).forEach((product) => {
      if (!product || !product.url || !product.name) return;
      const card = document.createElement('a');
      card.className = 'gt-bot-product';
      card.href = product.url;

      if (product.image) {
        const image = document.createElement('img');
        image.src = product.image;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        card.append(image);
      } else {
        const placeholder = document.createElement('span');
        placeholder.className = 'gt-bot-product__placeholder';
        placeholder.textContent = 'GT';
        placeholder.setAttribute('aria-hidden', 'true');
        card.append(placeholder);
      }

      const name = document.createElement('strong');
      name.textContent = product.name;
      card.append(name);

      const price = document.createElement('span');
      price.textContent = product.price || (product.available ? 'متاح' : 'غير متاح');
      card.append(price);
      products.append(card);
    });

    products.hidden = products.children.length === 0;
  }

  function focusStoreSearch() {
    closePanel();
    const search = document.querySelector('.gt-global-search input[type="search"], [data-gt-search-form] input[type="search"]');
    if (search instanceof HTMLInputElement) {
      search.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      window.setTimeout(() => search.focus({ preventScroll: true }), reducedMotion ? 0 : 260);
      return;
    }
    const route = Array.isArray(config.routes) ? config.routes.find((item) => item?.type === 'focus-search' && item?.url) : null;
    if (route?.url) window.location.assign(route.url);
  }

  function renderActions(items) {
    if (!(actions instanceof HTMLElement) || !Array.isArray(items) || items.length === 0) return;
    actions.replaceChildren();

    items.forEach((item) => {
      if (!item || !item.label) return;
      if (item.type === 'focus-search') {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = item.label;
        button.addEventListener('click', focusStoreSearch);
        actions.append(button);
        return;
      }

      if (!item.url) return;
      const link = document.createElement('a');
      link.href = item.url;
      link.textContent = item.label;
      if (item.type === 'external' && /^https?:/i.test(item.url) && new URL(item.url, window.location.href).origin !== window.location.origin) {
        link.rel = 'noopener noreferrer';
      }
      actions.append(link);
    });
  }

  async function searchStoreProducts(query, signal) {
    if (!productsEndpoint || !query.trim()) return [];
    const url = new URL(productsEndpoint, window.location.origin);
    url.searchParams.set('search', query.trim());
    url.searchParams.set('per_page', '6');
    try {
      const response = await fetch(url.toString(), {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!response.ok) return [];
      const data = await response.json();
      if (!Array.isArray(data)) return [];
      return data.map(normalizeStoreProduct).filter(Boolean);
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      return [];
    }
  }

  async function sendToAssistant(message, signal) {
    if (!assistantEndpoint) return null;
    const response = await fetch(assistantEndpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-WP-Nonce': config.nonce || '',
      },
      body: JSON.stringify({ message }),
      signal,
    });
    let data = {};
    try {
      data = await response.json();
    } catch (_) {
      data = {};
    }
    if (!response.ok) {
      const error = new Error(data?.message || 'assistant-request-failed');
      error.responseMessage = data?.message || '';
      throw error;
    }
    return data;
  }

  async function send(message) {
    const value = message.trim();
    if (pending || !value || !(input instanceof HTMLInputElement) || !(submit instanceof HTMLButtonElement)) return;
    pending = true;
    input.disabled = true;
    submit.disabled = true;
    appendMessage(value, 'user');
    const loading = appendMessage(assistantEndpoint ? 'جاري مراجعة بيانات المتجر…' : (config.labels?.searching || 'جاري البحث في كتالوج المتجر…'), 'assistant', true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      if (assistantEndpoint) {
        const data = await sendToAssistant(value, controller.signal);
        loading?.remove();
        appendMessage(data?.message || 'تمت مراجعة بيانات المتجر.');
        renderProducts(Array.isArray(data?.products) ? data.products : []);
        if (Array.isArray(data?.actions) && data.actions.length) renderActions(data.actions);
        return;
      }

      const localProducts = await searchStoreProducts(value, controller.signal);
      loading?.remove();
      if (localProducts.length) {
        appendMessage(`وجدت ${localProducts.length} نتيجة مطابقة في كتالوج GT Marketplace.`);
        renderProducts(localProducts);
      } else {
        appendMessage(productsEndpoint ? (config.labels?.noProducts || 'لم أجد منتجات مطابقة في الكتالوج الحالي.') : (config.labels?.offline || 'خدمة المحادثة الذكية غير موصولة بعد.'));
      }
    } catch (error) {
      loading?.remove();
      if (assistantEndpoint && productsEndpoint && error?.name !== 'AbortError') {
        const fallbackProducts = await searchStoreProducts(value, controller.signal).catch(() => []);
        if (fallbackProducts.length) {
          appendMessage('تعذر الوصول إلى محرك المساعد، لكن وجدت نتائج مباشرة من كتالوج المتجر.');
          renderProducts(fallbackProducts);
        } else {
          appendMessage(error?.responseMessage || 'تعذر الاتصال بالمساعد الآن. استخدم مسارات الخدمة المتاحة أو حاول مرة أخرى.');
        }
      } else {
        appendMessage(error?.name === 'AbortError' ? 'استغرق الرد وقتًا أطول من المتوقع. جرّب مرة أخرى.' : (config.labels?.offline || 'تعذر الاتصال بالمساعد الآن.'));
      }
    } finally {
      window.clearTimeout(timeout);
      pending = false;
      input.disabled = false;
      submit.disabled = false;
      input.focus({ preventScroll: true });
    }
  }

  launcher?.addEventListener('click', () => panel?.hidden ? openPanel() : closePanel());
  closeButton?.addEventListener('click', closePanel);
  root.querySelector('[data-gt-bot-static-action="search"]')?.addEventListener('click', focusStoreSearch);

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!(input instanceof HTMLInputElement)) return;
    const message = input.value;
    input.value = '';
    send(message);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel instanceof HTMLElement && !panel.hidden) closePanel();
  });

  window.visualViewport?.addEventListener('resize', setViewportHeight, { passive: true });
  window.addEventListener('resize', setViewportHeight, { passive: true });
  setViewportHeight();
})();
