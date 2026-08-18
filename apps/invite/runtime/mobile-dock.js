(() => {
  'use strict';

  const dock = document.querySelector('.mobile-dock');
  if (!dock || dock.dataset.controllerReady === 'true') return;

  const entries = [...dock.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, selector: link.getAttribute('href') }))
    .map(entry => ({ ...entry, section: entry.selector ? document.querySelector(entry.selector) : null }))
    .filter(entry => entry.section);

  if (!entries.length) return;

  dock.dataset.controllerReady = 'true';

  const defaultEntry = entries.find(entry => entry.selector === '#rsvp') || entries[0];
  let activeEntry = null;
  let clickLockUntil = 0;
  let scrollFrame = 0;

  function syncIndicator() {
    if (!activeEntry?.link?.isConnected || !dock.isConnected) return;
    const dockRect = dock.getBoundingClientRect();
    const linkRect = activeEntry.link.getBoundingClientRect();
    const x = linkRect.left - dockRect.left;
    const width = linkRect.width;
    const lineX = x + (width / 2) - 12;

    dock.style.setProperty('--dock-active-x', `${x}px`);
    dock.style.setProperty('--dock-active-width', `${width}px`);
    dock.style.setProperty('--dock-line-x', `${lineX}px`);
    dock.dataset.activeReady = 'true';
  }

  function setActive(entry, { lock = false } = {}) {
    if (!entry) return;
    if (lock) clickLockUntil = performance.now() + 950;
    activeEntry = entry;

    for (const item of entries) {
      if (item === entry) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }

    syncIndicator();
  }

  function entryFromHash() {
    return entries.find(entry => entry.selector === location.hash) || null;
  }

  function entryFromViewport() {
    const activationLine = Math.min(innerHeight * 0.42, 360);
    let candidate = null;

    for (const entry of entries) {
      const rect = entry.section.getBoundingClientRect();
      if (rect.top <= activationLine) candidate = entry;
      else if (!candidate && rect.top < innerHeight * 0.78 && rect.bottom > activationLine) candidate = entry;
    }

    return candidate || activeEntry || defaultEntry;
  }

  function updateFromViewport({ force = false } = {}) {
    if (!force && performance.now() < clickLockUntil) return;
    setActive(entryFromViewport());
  }

  function scheduleViewportUpdate() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      updateFromViewport();
    });
  }

  for (const entry of entries) {
    entry.link.addEventListener('click', () => setActive(entry, { lock: true }));
  }

  addEventListener('scroll', scheduleViewportUpdate, { passive: true });
  addEventListener('resize', () => {
    syncIndicator();
    scheduleViewportUpdate();
  }, { passive: true });
  addEventListener('hashchange', () => setActive(entryFromHash() || entryFromViewport(), { lock: true }));
  addEventListener('pageshow', () => {
    setActive(entryFromHash() || entryFromViewport());
    requestAnimationFrame(syncIndicator);
  });

  if ('onscrollend' in window) {
    addEventListener('scrollend', () => {
      clickLockUntil = 0;
      updateFromViewport({ force: true });
    }, { passive: true });
  } else {
    let settleTimer;
    addEventListener('scroll', () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        clickLockUntil = 0;
        updateFromViewport({ force: true });
      }, 180);
    }, { passive: true });
  }

  const resizeObserver = 'ResizeObserver' in window
    ? new ResizeObserver(() => syncIndicator())
    : null;
  resizeObserver?.observe(dock);
  entries.forEach(entry => resizeObserver?.observe(entry.link));

  const directionObserver = new MutationObserver(syncIndicator);
  directionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir', 'lang']
  });

  window.visualViewport?.addEventListener('resize', syncIndicator, { passive: true });

  setActive(entryFromHash() || defaultEntry);
  requestAnimationFrame(() => {
    syncIndicator();
    if (scrollY > 8) updateFromViewport({ force: true });
  });
})();
