(() => {
  'use strict';

  const INTRO_KEY = 'gtMarketplaceIntro:reference-2026-08';
  const TRANSITION_KEY = 'gtMarketplaceTransition:pending';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const intro = document.querySelector('[data-gt-entry-intro]');
  const video = intro?.querySelector('[data-gt-entry-video]');
  const ambient = intro?.querySelector('[data-gt-entry-ambient]');
  const skip = intro?.querySelector('[data-gt-entry-skip]');
  const transition = document.querySelector('[data-gt-page-transition]');

  const storage = {
    get(key) {
      try {
        return window.sessionStorage.getItem(key);
      } catch (_) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.sessionStorage.setItem(key, value);
      } catch (_) {
        // Session storage is optional; never block storefront access.
      }
    },
    remove(key) {
      try {
        window.sessionStorage.removeItem(key);
      } catch (_) {
        // no-op
      }
    },
  };

  function finalizeIntro() {
    if (!intro || intro.hidden) return;
    storage.set(INTRO_KEY, '1');
    intro.classList.add('is-finishing');
    window.setTimeout(() => {
      video?.pause();
      ambient?.pause();
      intro.hidden = true;
      intro.setAttribute('aria-hidden', 'true');
      intro.classList.remove('is-finishing');
      document.documentElement.classList.remove('gt-intro-active');
    }, reducedMotion ? 20 : 260);
  }

  function startIntro() {
    if (!intro || !video || storage.get(INTRO_KEY) === '1') return;

    intro.hidden = false;
    intro.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('gt-intro-active');
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const revealSkip = window.setTimeout(() => {
      if (skip && !intro.hidden) skip.hidden = false;
    }, 1200);

    const safety = window.setTimeout(finalizeIntro, 12000);
    const finish = () => {
      window.clearTimeout(safety);
      window.clearTimeout(revealSkip);
      finalizeIntro();
    };

    video.addEventListener('ended', finish, { once: true });
    video.addEventListener('error', finish, { once: true });
    skip?.addEventListener('click', finish, { once: true });

    if (ambient && !isMobile && !reducedMotion) {
      ambient.muted = true;
      ambient.defaultMuted = true;
      ambient.playsInline = true;
      video.addEventListener('timeupdate', () => {
        if (Math.abs((ambient.currentTime || 0) - video.currentTime) > 0.3) {
          ambient.currentTime = video.currentTime;
        }
      });
      const ambientPlay = ambient.play();
      ambientPlay?.catch?.(() => {});
    }

    const play = video.play();
    play?.catch?.(() => {
      // Autoplay can fail on unusual browser policies; keep the poster and skip path available.
      if (skip) skip.hidden = false;
    });
  }

  function showTransition({ arriving = false } = {}) {
    if (!transition) return;
    transition.hidden = false;
    transition.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => transition.classList.add('is-visible'));

    if (!arriving) return;
    window.setTimeout(() => {
      transition.classList.add('is-leaving');
      window.setTimeout(() => {
        transition.classList.remove('is-visible', 'is-leaving');
        transition.hidden = true;
        transition.setAttribute('aria-hidden', 'true');
      }, reducedMotion ? 20 : 180);
    }, reducedMotion ? 0 : 80);
  }

  function isInternalNavigation(anchor, event) {
    if (!anchor || event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target && anchor.target !== '_self') return false;
    if (anchor.hasAttribute('download') || anchor.dataset.noTransition !== undefined) return false;

    const raw = anchor.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || /^(mailto:|tel:|sms:|javascript:)/i.test(raw)) return false;

    let url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch (_) {
      return false;
    }

    if (url.origin !== window.location.origin) return false;
    if (url.pathname.startsWith('/wp-admin') || url.pathname.startsWith('/wp-login.php')) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return false;
    return true;
  }

  document.addEventListener(
    'click',
    (event) => {
      const anchor = event.target.closest?.('a[href]');
      if (!isInternalNavigation(anchor, event)) return;

      event.preventDefault();
      storage.set(TRANSITION_KEY, '1');
      showTransition();
      const destination = anchor.href;
      requestAnimationFrame(() => window.location.assign(destination));
    },
    true
  );

  document.addEventListener(
    'submit',
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || event.defaultPrevented) return;
      if (form.target && form.target !== '_self') return;
      const action = new URL(form.action || window.location.href, window.location.href);
      if (action.origin !== window.location.origin) return;
      storage.set(TRANSITION_KEY, '1');
      showTransition();
    },
    true
  );

  window.addEventListener('pageshow', (event) => {
    if (storage.get(TRANSITION_KEY) === '1' || event.persisted) {
      storage.remove(TRANSITION_KEY);
      showTransition({ arriving: true });
    }
  });

  if (storage.get(TRANSITION_KEY) === '1') {
    storage.remove(TRANSITION_KEY);
    showTransition({ arriving: true });
  }

  startIntro();
})();
