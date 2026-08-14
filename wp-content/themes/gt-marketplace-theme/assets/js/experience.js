(() => {
  'use strict';

  const INTRO_KEY = 'gtMarketplaceIntro:2026-08';
  const TRANSITION_KEY = 'gtMarketplaceTransition:pending';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  const intro = document.querySelector('[data-gt-entry-intro]');
  const video = intro?.querySelector('[data-gt-entry-video]');
  const skip = intro?.querySelector('[data-gt-entry-skip]');
  const transition = document.querySelector('[data-gt-page-transition]');

  const storage = {
    get(key) {
      try { return window.sessionStorage.getItem(key); } catch (_) { return null; }
    },
    set(key, value) {
      try { window.sessionStorage.setItem(key, value); } catch (_) { /* no-op */ }
    },
    remove(key) {
      try { window.sessionStorage.removeItem(key); } catch (_) { /* no-op */ }
    },
  };

  function hideIntro() {
    if (!intro || intro.hidden) return;
    storage.set(INTRO_KEY, '1');
    intro.classList.add('is-finishing');
    window.setTimeout(() => intro.classList.add('is-closing'), prefersReducedMotion ? 0 : 180);
    window.setTimeout(() => {
      intro.hidden = true;
      intro.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('gt-intro-active');
      if (video) {
        video.pause();
      }
    }, prefersReducedMotion ? 40 : 560);
  }

  function showIntro() {
    if (!intro || !video || storage.get(INTRO_KEY) === '1') return;

    intro.hidden = false;
    intro.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('gt-intro-active');
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const play = video.play();
    if (play && typeof play.catch === 'function') {
      play.catch(() => {
        // Autoplay policies can still fail on unusual browsers; the intro remains skippable.
      });
    }

    const safety = window.setTimeout(hideIntro, 10500);
    video.addEventListener('ended', () => {
      window.clearTimeout(safety);
      hideIntro();
    }, { once: true });

    skip?.addEventListener('click', () => {
      window.clearTimeout(safety);
      hideIntro();
    }, { once: true });
  }

  function showTransition({ arriving = false } = {}) {
    if (!transition) return;
    transition.hidden = false;
    transition.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => transition.classList.add('is-visible'));

    if (arriving) {
      window.setTimeout(() => {
        transition.classList.add('is-leaving');
        window.setTimeout(() => {
          transition.classList.remove('is-visible', 'is-leaving');
          transition.hidden = true;
          transition.setAttribute('aria-hidden', 'true');
        }, prefersReducedMotion ? 80 : 260);
      }, prefersReducedMotion ? 20 : 160);
    }
  }

  function shouldTransition(anchor, event) {
    if (!anchor || event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target && anchor.target !== '_self') return false;
    if (anchor.hasAttribute('download') || anchor.dataset.noTransition !== undefined) return false;

    const raw = anchor.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || /^(mailto:|tel:|sms:|javascript:)/i.test(raw)) return false;

    let url;
    try { url = new URL(anchor.href, window.location.href); } catch (_) { return false; }
    if (url.origin !== window.location.origin) return false;
    if (url.pathname.startsWith('/wp-admin') || url.pathname.startsWith('/wp-login.php')) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return false;

    return true;
  }

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest?.('a[href]');
    if (!shouldTransition(anchor, event)) return;

    const destination = anchor.href;
    event.preventDefault();
    storage.set(TRANSITION_KEY, '1');
    showTransition();
    window.setTimeout(() => { window.location.assign(destination); }, prefersReducedMotion ? 0 : 65);
  }, true);

  if (storage.get(TRANSITION_KEY) === '1') {
    storage.remove(TRANSITION_KEY);
    showTransition({ arriving: true });
  }

  // The owner wants the opening video when entering the public homepage. Save-data users still
  // get the poster-backed intro but are never forced to download more media than the browser needs.
  if (intro && (!saveData || video?.readyState >= 1)) {
    showIntro();
  } else if (intro) {
    showIntro();
  }
})();
