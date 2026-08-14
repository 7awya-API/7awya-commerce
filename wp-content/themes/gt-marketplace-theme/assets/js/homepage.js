(() => {
	'use strict';

	const root = document.documentElement;
	const isRtl = root.getAttribute('dir') === 'rtl';
	const reducedMotion = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;

	const markMediaReady = (media) => {
		media.classList.remove('is-loading');
	};

	const initializeMediaLoading = () => {
		document
			.querySelectorAll('[data-gt-media-loading]')
			.forEach((media) => {
				const image = media.querySelector('img');

				if (!(image instanceof window.HTMLImageElement)) {
					markMediaReady(media);
					return;
				}

				if (image.complete) {
					markMediaReady(media);
					return;
				}

				image.addEventListener('load', () => markMediaReady(media), {
					once: true,
				});
				image.addEventListener('error', () => markMediaReady(media), {
					once: true,
				});
			});
	};

	const getRailOffset = (rail) => {
		if (!isRtl) {
			return rail.scrollLeft;
		}

		return Math.abs(rail.scrollLeft);
	};

	const updateRailControls = (shell, rail) => {
		const previous = shell.querySelector(
			'[data-gt-rail-action="previous"]'
		);
		const next = shell.querySelector('[data-gt-rail-action="next"]');
		const maximum = Math.max(0, rail.scrollWidth - rail.clientWidth);
		const offset = getRailOffset(rail);
		const hasOverflow = maximum > 4;

		if (previous instanceof window.HTMLButtonElement) {
			previous.disabled = !hasOverflow || offset <= 4;
			previous.setAttribute('aria-disabled', String(previous.disabled));
		}

		if (next instanceof window.HTMLButtonElement) {
			next.disabled = !hasOverflow || offset >= maximum - 4;
			next.setAttribute('aria-disabled', String(next.disabled));
		}
	};

	const moveRail = (rail, action) => {
		const amount = Math.max(rail.clientWidth * 0.82, 260);
		const direction = action === 'next' ? 1 : -1;
		const physicalDirection = isRtl ? direction * -1 : direction;

		rail.scrollBy({
			behavior: reducedMotion ? 'auto' : 'smooth',
			left: physicalDirection * amount,
		});
	};

	const initializeProductRails = () => {
		document
			.querySelectorAll('[data-gt-product-rail-shell]')
			.forEach((shell) => {
				const rail = shell.querySelector('[data-gt-product-rail]');

				if (!(rail instanceof window.HTMLElement)) {
					return;
				}

				shell
					.querySelectorAll('[data-gt-rail-action]')
					.forEach((control) => {
						control.addEventListener('click', () => {
							if (
								!(control instanceof window.HTMLButtonElement)
							) {
								return;
							}

							moveRail(
								rail,
								control.dataset.gtRailAction || 'next'
							);
						});
					});

				rail.addEventListener(
					'scroll',
					() => updateRailControls(shell, rail),
					{ passive: true }
				);

				updateRailControls(shell, rail);
			});
	};

	const addViewCartLink = (button, config) => {
		const card = button.closest('.gt-product-card');
		if (!(card instanceof window.HTMLElement)) {
			return;
		}

		let link = card.querySelector('a.added_to_cart.wc-forward');
		if (!(link instanceof window.HTMLAnchorElement)) {
			link = document.createElement('a');
			link.className = 'added_to_cart wc-forward';
			link.href = config.cart_url || '/cart/';
			button.insertAdjacentElement('afterend', link);
		}
		link.textContent = config.i18n_view_cart || 'View cart';
	};

	const initializeHomepageQuickAddState = () => {
		const jquery = window.jQuery;
		if (typeof jquery !== 'function') {
			return;
		}

		const config = window.wc_add_to_cart_params || {};
		jquery(document.body).on(
			'added_to_cart.gtHomepage',
			(_event, _fragments, _cartHash, jqueryButton) => {
				const button = jqueryButton?.get?.(0);
				if (
					!(button instanceof window.HTMLAnchorElement) ||
					!button.matches(
						'a.gt-product-card__button.ajax_add_to_cart[data-product_id]'
					)
				) {
					return;
				}

				button.classList.remove('loading');
				button.classList.add('added');
				button.removeAttribute('aria-busy');
				addViewCartLink(button, config);
			}
		);
	};

	const padTime = (value) => String(value).padStart(2, '0');

	const initializeCountdown = (countdown) => {
		const value = countdown.querySelector('[data-gt-countdown-value]');
		const end = Date.parse(countdown.dataset.end || '');
		const expiredLabel = countdown.dataset.expiredLabel || '';

		if (!(value instanceof window.HTMLElement) || Number.isNaN(end)) {
			countdown.hidden = true;
			return;
		}

		let intervalId = 0;

		const update = () => {
			const remaining = Math.max(0, end - Date.now());

			if (remaining <= 0) {
				value.textContent = expiredLabel;
				countdown.classList.add('is-expired');
				if (intervalId > 0) {
					window.clearInterval(intervalId);
				}
				return;
			}

			const totalSeconds = Math.floor(remaining / 1000);
			const hours = Math.floor(totalSeconds / 3600);
			const minutes = Math.floor((totalSeconds % 3600) / 60);
			const seconds = totalSeconds % 60;

			value.textContent = `${padTime(hours)}:${padTime(
				minutes
			)}:${padTime(seconds)}`;
		};

		update();
		intervalId = window.setInterval(update, 1000);
	};

	const initializeCountdowns = () => {
		document
			.querySelectorAll('[data-gt-countdown]')
			.forEach(initializeCountdown);
	};

	const refreshRails = () => {
		document
			.querySelectorAll('[data-gt-product-rail-shell]')
			.forEach((shell) => {
				const rail = shell.querySelector('[data-gt-product-rail]');
				if (rail instanceof window.HTMLElement) {
					updateRailControls(shell, rail);
				}
			});
	};

	initializeMediaLoading();
	initializeProductRails();
	initializeHomepageQuickAddState();
	initializeCountdowns();
	window.addEventListener('resize', refreshRails);
})();
