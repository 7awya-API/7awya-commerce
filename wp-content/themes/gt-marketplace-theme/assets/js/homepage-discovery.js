(() => {
	'use strict';

	const notice = document.querySelector('[data-gt-development-notice]');

	if (!(notice instanceof window.HTMLElement)) {
		return;
	}

	const storageKey = 'gt-marketplace-development-notice-dismissed';

	try {
		if (window.sessionStorage.getItem(storageKey) === '1') {
			notice.hidden = true;
			return;
		}
	} catch {
		// The notice remains visible when storage is unavailable.
	}

	const dismiss = notice.querySelector(
		'[data-gt-development-notice-dismiss]'
	);

	dismiss?.addEventListener('click', () => {
		notice.hidden = true;

		try {
			window.sessionStorage.setItem(storageKey, '1');
		} catch {
			// Storage can be unavailable in privacy-restricted environments.
		}
	});
})();
