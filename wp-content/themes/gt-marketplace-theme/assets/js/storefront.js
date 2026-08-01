(() => {
  'use strict';

  const context = window.GT_MARKETPLACE_CONTEXT || {};
  const root = document.documentElement;

  if (context.direction === 'rtl' || context.direction === 'ltr') {
    root.dataset.gtDirection = context.direction;
  }

  if (typeof context.locale === 'string' && context.locale.length > 0) {
    root.dataset.gtLocale = context.locale;
  }

  document.dispatchEvent(
    new CustomEvent('gt-marketplace:ready', {
      detail: {
        direction: context.direction || root.dir || 'ltr',
        locale: context.locale || root.lang || 'en',
      },
    })
  );
})();
