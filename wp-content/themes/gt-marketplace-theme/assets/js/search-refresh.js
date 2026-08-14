(() => {
	'use strict';

	/**
	 * Keep the base search shell state in sync without creating another prompt.
	 * The reference commerce layer owns the animated prompt and sources its
	 * rotating terms only from real WooCommerce categories and brands.
	 *
	 * @param {HTMLFormElement} form Search form.
	 */
	function enhanceSearch(form) {
		const input = form.querySelector('input[type="search"]');
		if (!input || form.dataset.gtSearchStateEnhanced === '1') {
			return;
		}

		form.dataset.gtSearchStateEnhanced = '1';

		const syncState = () => {
			form.classList.toggle(
				'is-search-active',
				input.ownerDocument.activeElement === input ||
					input.value.trim().length > 0
			);
		};

		input.addEventListener('focus', syncState);
		input.addEventListener('input', syncState);
		input.addEventListener('blur', syncState);
		window.addEventListener('pageshow', syncState);

		syncState();
	}

	document
		.querySelectorAll('[data-gt-search-form], .gt-global-search')
		.forEach(enhanceSearch);
})();
