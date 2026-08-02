(() => {
  'use strict';

  const intro = document.querySelector('[data-gt-first-visit-intro]');

  if (!(intro instanceof HTMLElement)) {
    return;
  }

  const video = intro.querySelector('[data-gt-intro-video]');
  const skip = intro.querySelector('[data-gt-intro-skip]');
  const storageKey = intro.dataset.storageKey || 'gtMarketplaceIntro:v1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previousFocus = null;
  let active = false;

  const readCompletion = () => {
    try {
      return window.localStorage.getItem(storageKey);
    } catch {
      try {
        return window.sessionStorage.getItem(storageKey);
      } catch {
        return null;
      }
    }
  };

  const saveCompletion = () => {
    try {
      window.localStorage.setItem(storageKey, 'completed');
    } catch {
      try {
        window.sessionStorage.setItem(storageKey, 'completed');
      } catch {
        // Persistence is optional; the overlay always remains dismissible.
      }
    }
  };

  const getFocusableElements = () =>
    Array.from(
      intro.querySelectorAll(
        'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element instanceof HTMLElement && !element.hidden);

  const closeIntro = () => {
    if (!active) {
      return;
    }

    active = false;
    saveCompletion();
    intro.hidden = true;
    document.body.classList.remove('gt-intro-open');

    if (video instanceof HTMLVideoElement) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }

    if (previousFocus instanceof HTMLElement) {
      previousFocus.focus({ preventScroll: true });
    }
  };

  const playVideo = () => {
    if (!(video instanceof HTMLVideoElement) || reduceMotion.matches) {
      return;
    }

    const source = video.dataset.src;

    if (!source) {
      return;
    }

    video.src = source;
    video.muted = true;
    video.load();

    const playback = video.play();

    if (playback instanceof Promise) {
      playback.catch(() => undefined);
    }
  };

  const openIntro = () => {
    if (readCompletion()) {
      intro.remove();
      return;
    }

    previousFocus = document.activeElement;
    active = true;
    intro.hidden = false;
    document.body.classList.add('gt-intro-open');
    playVideo();

    if (skip instanceof HTMLButtonElement) {
      window.requestAnimationFrame(() => skip.focus({ preventScroll: true }));
    }
  };

  intro.addEventListener('keydown', (event) => {
    if (!active) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeIntro();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const elements = getFocusableElements();

    if (elements.length === 0) {
      event.preventDefault();
      return;
    }

    const first = elements[0];
    const last = elements[elements.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (skip instanceof HTMLButtonElement) {
    skip.addEventListener('click', closeIntro);
  }

  if (video instanceof HTMLVideoElement) {
    video.addEventListener('ended', closeIntro);
  }

  document.addEventListener('visibilitychange', () => {
    if (!(video instanceof HTMLVideoElement) || !active || reduceMotion.matches) {
      return;
    }

    if (document.hidden) {
      video.pause();
      return;
    }

    const playback = video.play();

    if (playback instanceof Promise) {
      playback.catch(() => undefined);
    }
  });

  openIntro();
})();
