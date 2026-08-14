(() => {
  'use strict';

  const INTRO_KEY = 'gtMarketplaceIntro:2026-08';
  const TRANSITION_KEY = 'gtMarketplaceTransition:pending';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      if (video) video.pause();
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
        // The intro remains visible and skippable if an unusual browser blocks autoplay.
      });
    }

    const safety = window.setTimeout(hideIntro, 10500);
    video.addEventListener('ended', () => {
      window.clearTimeout(safety);
      hideIntro();
    }, { once: true });

    video.addEventListener('error', () => {
      window.clearTimeout(safety);
      hideIntro();
    }, { once: true });

    skip?.addEventListener('click', () => {
      window.clearTimeout(safety);
      hideIntro();
    }, { once: true });
  }

  function showTransition({ arriving = false } = {}) {
    if (!transition || document.documentElement.classList.contains('gt-intro-active')) return;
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

  function internalUrl(value) {
    try {
      const url = new URL(value, window.location.href);
      return url.origin === window.location.origin ? url : null;
    } catch (_) {
      return null;
    }
  }

  function shouldTransition(anchor, event) {
    if (!anchor || event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target && anchor.target !== '_self') return false;
    if (anchor.hasAttribute('download') || anchor.dataset.noTransition !== undefined) return false;

    const raw = anchor.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || /^(mailto:|tel:|sms:|javascript:)/i.test(raw)) return false;

    const url = internalUrl(anchor.href);
    if (!url) return false;
    if (url.pathname.startsWith('/wp-admin') || url.pathname.startsWith('/wp-login.php')) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return false;

    return true;
  }

  function shouldTransitionForm(form) {
    if (!(form instanceof HTMLFormElement) || form.dataset.noTransition !== undefined) return false;
    if (form.target && form.target !== '_self') return false;
    const url = internalUrl(form.action || window.location.href);
    if (!url || url.pathname.startsWith('/wp-admin') || url.pathname.startsWith('/wp-login.php')) return false;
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

  document.addEventListener('submit', (event) => {
    if (!shouldTransitionForm(event.target)) return;
    storage.set(TRANSITION_KEY, '1');
    showTransition();
  }, true);

  window.addEventListener('pagehide', () => {
    if (document.documentElement.classList.contains('gt-intro-active')) return;
    storage.set(TRANSITION_KEY, '1');
    showTransition();
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || !transition) return;
    transition.classList.remove('is-visible', 'is-leaving');
    transition.hidden = true;
    transition.setAttribute('aria-hidden', 'true');
  });

  if (storage.get(TRANSITION_KEY) === '1') {
    storage.remove(TRANSITION_KEY);
    showTransition({ arriving: true });
  }

  showIntro();
})();
