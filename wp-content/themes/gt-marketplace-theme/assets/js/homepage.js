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

	const updateCartFragments = (fragments) => {
		if (!fragments || typeof fragments !== 'object') {
			return;
		}

		Object.entries(fragments).forEach(([selector, html]) => {
			if (typeof html !== 'string' || !html.trim()) {
				return;
			}

			let nodes;
			try {
				nodes = document.querySelectorAll(selector);
			} catch (_) {
				return;
			}

			const template = document.createElement('template');
			template.innerHTML = html.trim();
			const replacement = template.content.firstElementChild;
			if (!(replacement instanceof window.HTMLElement)) {
				return;
			}

			nodes.forEach((node) => node.replaceWith(replacement.cloneNode(true)));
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

	const initializeHomepageQuickAdd = () => {
		document.addEventListener(
			'click',
			async (event) => {
				const target = event.target;
				if (!(target instanceof window.Element)) {
					return;
				}

				const button = target.closest(
					'a.gt-product-card__button.ajax_add_to_cart[data-product_id]'
				);
				if (!(button instanceof window.HTMLAnchorElement)) {
					return;
				}

				const config = window.wc_add_to_cart_params || {};
				const ajaxTemplate = String(config.wc_ajax_url || '');
				const productId = Number(button.dataset.product_id || 0);
				if (!ajaxTemplate || !productId || button.classList.contains('loading')) {
					return;
				}

				event.preventDefault();
				event.stopImmediatePropagation();

				const endpoint = ajaxTemplate.replace('%%endpoint%%', 'add_to_cart');
				const payload = new URLSearchParams({
					product_id: String(productId),
					quantity: button.dataset.quantity || '1',
				});
				if (button.dataset.product_sku) {
					payload.set('product_sku', button.dataset.product_sku);
				}

				button.classList.remove('added');
				button.classList.add('loading');
				button.setAttribute('aria-busy', 'true');

				try {
					const response = await fetch(endpoint, {
						method: 'POST',
						credentials: 'same-origin',
						headers: {
							Accept: 'application/json',
							'Content-Type':
								'application/x-www-form-urlencoded; charset=UTF-8',
							'X-Requested-With': 'XMLHttpRequest',
						},
						body: payload.toString(),
					});
					const result = await response.json();

					if (!response.ok || result?.error) {
						if (result?.product_url) {
							window.location.assign(result.product_url);
						}
						return;
					}

					updateCartFragments(result?.fragments);
					button.classList.add('added');
					addViewCartLink(button, config);

					if (typeof window.jQuery === 'function') {
						window.jQuery(document.body).trigger('added_to_cart', [
							result?.fragments || {},
							result?.cart_hash || '',
							window.jQuery(button),
						]);
					}
				} catch (_) {
					// Preserve the current page and let the shopper retry. A network failure
					// must not create a duplicate add-to-cart request via fallback navigation.
				} finally {
					button.classList.remove('loading');
					button.removeAttribute('aria-busy');
				}
			},
			true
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
	initializeHomepageQuickAdd();
	initializeCountdowns();
	window.addEventListener('resize', refreshRails);
})();
