(() => {
	'use strict';

	const FALLBACK_AR = [
		'الهواتف',
		'اللابتوبات',
		'الألعاب',
		'الشاشات',
		'Apple',
		'Samsung',
		'Sony',
	];
	const FALLBACK_EN = [
		'phones',
		'laptops',
		'gaming',
		'monitors',
		'Apple',
		'Samsung',
		'Sony',
	];
	const reducedMotion = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;

	function uniqueTerms(values) {
		return [
			...new Set(
				values
					.map((value) => value.trim())
					.filter((value) => value.length > 1)
			),
		].slice(0, 12);
	}

	function categoryTerms() {
		return uniqueTerms(
			[...document.querySelectorAll('.gt-category-links a')].map(
				(node) => node.textContent || ''
			)
		);
	}

	function enhanceSearch(form) {
		const input = form.querySelector('input[type="search"]');
		if (!input || form.dataset.gtSearchEnhanced === '1') {
			return;
		}

		form.dataset.gtSearchEnhanced = '1';
		const isArabic =
			(document.documentElement.lang || '')
				.toLowerCase()
				.startsWith('ar') || document.documentElement.dir === 'rtl';
		const fallback = isArabic ? FALLBACK_AR : FALLBACK_EN;
		const terms = uniqueTerms([...categoryTerms(), ...fallback]);
		let index = 0;
		let timer = null;

		const prompt = document.createElement('span');
		prompt.className = 'gt-search-prompt';
		prompt.setAttribute('aria-hidden', 'true');

		const prefix = document.createElement('span');
		prefix.className = 'gt-search-prompt__prefix';
		prefix.textContent = isArabic ? 'بحث عن' : 'Search for';

		const term = document.createElement('span');
		term.className = 'gt-search-prompt__term';
		term.textContent = terms[0] || fallback[0];

		prompt.append(prefix, term);
		form.append(prompt);
		input.setAttribute('placeholder', '');

		const syncState = () => {
			form.classList.toggle(
				'is-search-active',
				document.activeElement === input ||
					input.value.trim().length > 0
			);
		};

		const rotate = () => {
			if (
				reducedMotion ||
				terms.length < 2 ||
				document.hidden ||
				document.activeElement === input ||
				input.value.trim()
			) {
				return;
			}
			term.classList.add('is-changing');
			window.setTimeout(() => {
				index = (index + 1) % terms.length;
				term.textContent = terms[index];
				term.classList.remove('is-changing');
			}, 140);
		};

		const start = () => {
			if (reducedMotion || timer) {
				return;
			}
			timer = window.setInterval(rotate, 1000);
		};

		const stop = () => {
			if (!timer) {
				return;
			}
			window.clearInterval(timer);
			timer = null;
		};

		input.addEventListener('focus', () => {
			syncState();
			stop();
		});
		input.addEventListener('input', syncState);
		input.addEventListener('blur', () => {
			syncState();
			if (!input.value.trim()) {
				start();
			}
		});
		document.addEventListener('visibilitychange', () => {
			if (document.hidden) {
				stop();
			} else if (
				document.activeElement !== input &&
				!input.value.trim()
			) {
				start();
			}
		});

		syncState();
		start();
	}

	document
		.querySelectorAll('[data-gt-search-form], .gt-global-search')
		.forEach(enhanceSearch);
})();
