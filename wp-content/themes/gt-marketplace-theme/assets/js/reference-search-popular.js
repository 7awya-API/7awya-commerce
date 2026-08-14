(() => {
	'use strict';

	const config = window.GT_REFERENCE_UI || {};
	const popular = Array.isArray(config.popularSearches)
		? config.popularSearches.filter(Boolean).slice(0, 8)
		: [];
	if (!popular.length) {
		return;
	}

	const form = document.querySelector(
		'.gt-global-search[data-gt-search-form]'
	);
	const input = form?.querySelector('input[type="search"]');
	if (
		!(form instanceof HTMLFormElement) ||
		!(input instanceof HTMLInputElement)
	) {
		return;
	}

	const appendPopular = () => {
		const panel = form.querySelector('[data-gt-search-suggestions]');
		if (
			!panel ||
			input.value.trim() ||
			panel.querySelector('[data-gt-popular-searches]')
		) {
			return;
		}

		const section = document.createElement('section');
		section.className = 'gt-search-suggestions__section';
		section.dataset.gtPopularSearches = '';
		const heading = document.createElement('strong');
		heading.textContent = config.labels?.popular || 'الأكثر بحثًا';
		section.append(heading);
		const list = document.createElement('div');
		list.className = 'gt-search-suggestions__popular';

		popular.forEach((query) => {
			const link = document.createElement('a');
			const url = new URL(
				form.action || window.location.href,
				window.location.href
			);
			url.searchParams.set('s', query);
			url.searchParams.set('post_type', 'product');
			link.href = url.toString();
			link.textContent = query;
			link.className = 'gt-search-popular-chip';
			list.append(link);
		});

		section.append(list);
		panel.append(section);
		panel.hidden = false;
	};

	input.addEventListener('focus', () => requestAnimationFrame(appendPopular));
	input.addEventListener('input', () => requestAnimationFrame(appendPopular));

	const observer = new MutationObserver(() =>
		requestAnimationFrame(appendPopular)
	);
	observer.observe(form, { childList: true, subtree: true });
})();
