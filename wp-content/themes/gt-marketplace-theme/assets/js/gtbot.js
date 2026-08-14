(() => {
  'use strict';

  const root = document.querySelector('[data-gt-bot]');
  const config = window.GT_BOT_CONFIG || {};
  if (!root || !config.endpoint) return;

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
  let pending = false;

  function setViewportHeight() {
    const height = window.visualViewport?.height || window.innerHeight;
    root.style.setProperty('--gt-bot-viewport-height', `${Math.round(height)}px`);
  }

  function openPanel() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    panel.classList.add('is-opening');
    setViewportHeight();
    window.setTimeout(() => panel.classList.remove('is-opening'), reducedMotion ? 0 : 220);
    window.setTimeout(() => input?.focus({ preventScroll: true }), 20);
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus({ preventScroll: true });
  }

  function appendMessage(text, role = 'assistant', loading = false) {
    const item = document.createElement('div');
    item.className = `gt-bot__message gt-bot__message--${role}${loading ? ' gt-bot__message--loading' : ''}`;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    item.append(paragraph);
    conversation.append(item);
    conversation.scrollTop = conversation.scrollHeight;
    return item;
  }

  function renderProducts(items) {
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
    if (search) {
      search.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      window.setTimeout(() => search.focus({ preventScroll: true }), reducedMotion ? 0 : 260);
      return;
    }
    window.location.assign('/?s=&post_type=product');
  }

  function renderActions(items) {
    if (!Array.isArray(items) || items.length === 0) return;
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

  async function send(message) {
    if (pending || !message.trim()) return;
    pending = true;
    input.disabled = true;
    submit.disabled = true;
    appendMessage(message.trim(), 'user');
    const loading = appendMessage('جاري مراجعة بيانات المتجر…', 'assistant', true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(config.endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': config.nonce || '',
        },
        body: JSON.stringify({ message: message.trim() }),
        signal: controller.signal,
      });

      const data = await response.json();
      loading.remove();
      if (!response.ok) {
        appendMessage(data?.message || 'تعذر إكمال الطلب الآن. استخدم أزرار التواصل أو حاول مرة أخرى.');
        return;
      }

      appendMessage(data?.message || 'تمت مراجعة بيانات المتجر.');
      renderProducts(data?.products || []);
      renderActions(data?.actions || []);
    } catch (error) {
      loading.remove();
      appendMessage(error?.name === 'AbortError' ? 'استغرق الرد وقتًا أطول من المتوقع. جرّب مرة أخرى.' : 'تعذر الاتصال بالمساعد الآن. يمكنك استخدام أزرار التواصل مباشرة.');
    } finally {
      window.clearTimeout(timeout);
      pending = false;
      input.disabled = false;
      submit.disabled = false;
      input.focus({ preventScroll: true });
    }
  }

  launcher?.addEventListener('click', () => panel.hidden ? openPanel() : closePanel());
  closeButton?.addEventListener('click', closePanel);
  root.querySelector('[data-gt-bot-static-action="search"]')?.addEventListener('click', focusStoreSearch);

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = input.value;
    input.value = '';
    send(message);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });

  window.visualViewport?.addEventListener('resize', setViewportHeight, { passive: true });
  window.addEventListener('resize', setViewportHeight, { passive: true });
  setViewportHeight();
})();
