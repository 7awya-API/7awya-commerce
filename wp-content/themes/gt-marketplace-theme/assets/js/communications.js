(() => {
	'use strict';

	const intro = document.querySelector('[data-gt-first-visit-intro]');

	if (!intro || window.navigator.webdriver) {
		if (intro) {
			intro.remove();
		}
		return;
	}

	const ownerDocument = intro.ownerDocument;
	const video = intro.querySelector('[data-gt-intro-video]');
	const skip = intro.querySelector('[data-gt-intro-skip]');
	const storageKey = intro.dataset.storageKey || 'gtMarketplaceIntro:v2';
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const connection = window.navigator.connection;
	const saveData = Boolean(connection && connection.saveData);
	let previousFocus = null;
	let active = false;
	let safetyTimer = null;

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
				// Persistence is optional; dismissal remains available.
			}
		}
	};

	const isFocusableElement = (element) =>
		element && typeof element.focus === 'function' && !element.hidden;

	const getFocusableElements = () =>
		Array.from(
			intro.querySelectorAll(
				'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
			)
		).filter(isFocusableElement);

	const removeIntro = () => {
		intro.remove();
	};

	const closeIntro = () => {
		if (!active) {
			removeIntro();
			return;
		}

		active = false;
		saveCompletion();
		intro.hidden = true;
		ownerDocument.body.classList.remove('gt-intro-open');

		if (safetyTimer) {
			window.clearTimeout(safetyTimer);
			safetyTimer = null;
		}

		if (video && typeof video.pause === 'function') {
			video.pause();
			video.removeAttribute('src');
			video.load();
		}

		if (isFocusableElement(previousFocus)) {
			previousFocus.focus({ preventScroll: true });
		}

		removeIntro();
	};

	const playVideo = () => {
		if (!video) {
			closeIntro();
			return;
		}

		const source = video.dataset.src;

		if (!source) {
			closeIntro();
			return;
		}

		video.src = source;
		video.muted = true;
		video.load();

		const playback = video.play();

		if (playback && typeof playback.catch === 'function') {
			playback.catch(closeIntro);
		}
	};

	const openIntro = () => {
		if (readCompletion()) {
			removeIntro();
			return;
		}

		if (reduceMotion.matches || saveData) {
			saveCompletion();
			removeIntro();
			return;
		}

		previousFocus = ownerDocument.activeElement;
		active = true;
		intro.hidden = false;
		ownerDocument.body.classList.add('gt-intro-open');
		playVideo();
		safetyTimer = window.setTimeout(closeIntro, 12000);

		if (isFocusableElement(skip)) {
			window.requestAnimationFrame(() =>
				skip.focus({ preventScroll: true })
			);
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
		const activeElement = ownerDocument.activeElement;

		if (event.shiftKey && activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	});

	if (skip) {
		skip.addEventListener('click', closeIntro);
	}

	if (video) {
		video.addEventListener('ended', closeIntro);
		video.addEventListener('error', closeIntro);
	}

	ownerDocument.addEventListener('visibilitychange', () => {
		if (!video || !active) {
			return;
		}

		if (ownerDocument.hidden) {
			video.pause();
			return;
		}

		const playback = video.play();

		if (playback && typeof playback.catch === 'function') {
			playback.catch(closeIntro);
		}
	});

	openIntro();
})();
