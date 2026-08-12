(() => {
  'use strict';

  const input = document.getElementById('gt-global-search-input');
  if (!(input instanceof HTMLInputElement)) return;

  const rtl = document.documentElement.dir === 'rtl' || document.documentElement.lang.toLowerCase().startsWith('ar');
  const phrases = rtl
    ? [
        'ابحث عن الهواتف واللابتوبات والألعاب',
        'جرّب: Apple أو Samsung',
        'ابحث عن Gaming و PC Components',
        'اكتشف PlayStation و Xbox',
        'ابحث عن NVIDIA أو AMD',
        'اكتب اسم المنتج أو الماركة أو القسم',
      ]
    : [
        'Search phones, laptops and gaming',
        'Try: Apple or Samsung',
        'Search Gaming and PC Components',
        'Discover PlayStation and Xbox',
        'Search NVIDIA or AMD',
        'Type a product, brand or category',
      ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let timer = 0;

  const applyPhrase = (phrase) => {
    if (document.activeElement === input || input.value.trim() !== '') return;

    if (reducedMotion) {
      input.placeholder = phrase;
      return;
    }

    input.classList.add('is-placeholder-switching');
    window.setTimeout(() => {
      if (document.activeElement !== input && input.value.trim() === '') {
        input.placeholder = phrase;
      }
      input.classList.remove('is-placeholder-switching');
    }, 165);
  };

  const tick = () => {
    index = (index + 1) % phrases.length;
    applyPhrase(phrases[index]);
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    stop();
    if (reducedMotion || document.activeElement === input || input.value.trim() !== '') return;
    timer = window.setInterval(tick, 2700);
  };

  applyPhrase(phrases[0]);
  start();

  input.addEventListener('focus', stop);
  input.addEventListener('input', () => {
    if (input.value.trim() !== '') stop();
  });
  input.addEventListener('blur', () => {
    if (input.value.trim() === '') {
      applyPhrase(phrases[index]);
      start();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
})();
