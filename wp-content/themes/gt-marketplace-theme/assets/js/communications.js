(() => {
  'use strict';

  const intro = document.querySelector('[data-gt-first-visit-intro]');

  if (!(intro instanceof HTMLElement)) {
    return;
  }

  const video = intro.querySelector('[data-gt-intro-video]');
  const skip = intro.querySelector('[data-gt-intro-skip]');
  const sound = intro.querySelector('[data-gt-intro-sound]');
  const soundIcon = intro.querySelector('[data-gt-intro-sound-icon]');
  const storageKey = intro.dataset.storageKey || 'gtMarketplaceIntro:v1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let previousFocus = null;
  let active = false;

  const mutedIcon =
    '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10Z"></path><path d="m17 9 4 6M21 9l-4 6"></path></svg>';
  const volumeIcon =
    '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10Z"></path><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"></path></svg>';

  const storage = {
    get() {
      try {
        return window.localStorage.getItem(storageKey);
      } catch (error) {
        try {
          return window.sessionStorage.getItem(storageKey);
        } catch (sessionError) {
          return null;
        }
      }
    },
    set(value) {
      try {
        window.localStorage.setItem(storageKey, value);
      } catch (error) {
        try {
          window.sessionStorage.setItem(storageKey, value);
        } catch (sessionError) {
          // Storage is optional; the intro remains dismissible without it.
        }
      }
    },
  };

  const focusableElements = () =>
    Array.from(
      intro.querySelectorAll(
        'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element instanceof HTMLElement && !element.hidden);

  const updateSoundState = () => {
    if (!(video instanceof HTMLVideoElement) || !(sound instanceof HTMLButtonElement)) {
      return;
    }

    const audible = !video.muted;
    sound.setAttribute('aria-pressed', audible ? 'true' : 'false');
    sound.setAttribute('aria-label', audible ? 'كتم صوت الفيديو' : 'تشغيل صوت الفيديو');

    if (soundIcon instanceof HTMLElement) {
      soundIcon.innerHTML = audible ? volumeIcon : mutedIcon;
    }
  };

  const closeIntro = () => {
    if (!active) {
      return;
    }

    active = false;
    storage.set('completed');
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

  const openIntro = () => {
    if (storage.get()) {
      intro.remove();
      return;
    }

    previousFocus = document.activeElement;
    active = true;
    intro.hidden = false;
    document.body.classList.add('gt-intro-open');

    if (video instanceof HTMLVideoElement && !reduceMotion.matches) {
      const source = video.dataset.src;

      if (source) {
        video.src = source;
        video.muted = true;
        video.load();
        const playback = video.play();

        if (playback instanceof Promise) {
          playback.catch(() => {
            // The user can still enter or enable playback through interaction.
          });
        }
      }
    }

    updateSoundState();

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

    const elements = focusableElements();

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

  if (sound instanceof HTMLButtonElement && video instanceof HTMLVideoElement) {
    sound.addEventListener('click', () => {
      video.muted = !video.muted;
      updateSoundState();

      if (video.paused && !reduceMotion.matches) {
        const playback = video.play();
        if (playback instanceof Promise) {
          playback.catch(() => {});
        }
      }
    });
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
    } else {
      const playback = video.play();
      if (playback instanceof Promise) {
        playback.catch(() => {});
      }
    }
  });

  openIntro();
})();
