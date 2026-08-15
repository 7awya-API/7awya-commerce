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

			nodes.forEach((node) =>
				node.replaceWith(replacement.cloneNode(true))
			);
		});
	};

	const commerceConfig = () => {
		const own = window.GT_HOMEPAGE_COMMERCE || {};
		const woo = window.wc_add_to_cart_params || {};
		let ajaxUrl = String(own.ajaxUrl || woo.wc_ajax_url || '');
		if (ajaxUrl.includes('%%endpoint%%')) {
			ajaxUrl = ajaxUrl.replace('%%endpoint%%', 'add_to_cart');
		}

		return {
			ajaxUrl,
			cartUrl: String(own.cartUrl || woo.cart_url || '/cart/'),
			viewCartLabel: String(
				own.viewCartLabel || woo.i18n_view_cart || 'View cart'
			),
		};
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
			link.href = config.cartUrl;
			button.insertAdjacentElement('afterend', link);
		}
		link.textContent = config.viewCartLabel;
	};

	const restoreQuickAddFallback = (button) => {
		const fallbackUrl = String(button.dataset.gtFallbackUrl || '');
		if (fallbackUrl) {
			button.href = fallbackUrl;
		}
	};

	const handleHomepageQuickAdd = async (event) => {
		const button = event.currentTarget;
		if (!(button instanceof window.HTMLAnchorElement)) {
			return;
		}

		// This card owns its quick-add lifecycle. Cancel anchor navigation before
		// consulting optional Woo globals so AJAX and a simultaneous GET cannot race.
		event.preventDefault();
		event.stopPropagation();
		event.stopImmediatePropagation();

		const productId = Number(button.dataset.product_id || 0);
		const config = commerceConfig();
		if (
			!productId ||
			!config.ajaxUrl ||
			button.classList.contains('loading')
		) {
			restoreQuickAddFallback(button);
			return;
		}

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

		const jquery = window.jQuery;
		if (typeof jquery === 'function') {
			jquery(document.body).trigger('adding_to_cart', [
				jquery(button),
				Object.fromEntries(payload.entries()),
			]);
		}

		try {
			const response = await fetch(config.ajaxUrl, {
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
				restoreQuickAddFallback(button);
				return;
			}

			updateCartFragments(result?.fragments);
			button.classList.add('added');
			addViewCartLink(button, config);

			if (typeof jquery === 'function') {
				jquery(document.body).trigger('added_to_cart', [
					result?.fragments || {},
					result?.cart_hash || '',
					jquery(button),
				]);
			}
		} catch (_) {
			restoreQuickAddFallback(button);
			// Keep the shopper on the current page; a failed network request must
			// not be retried as an accidental duplicate add-to-cart navigation.
		} finally {
			button.classList.remove('loading');
			button.removeAttribute('aria-busy');
		}
	};

	const initializeHomepageQuickAdd = () => {
		const config = commerceConfig();
		document
			.querySelectorAll(
				'a.gt-product-card__button.ajax_add_to_cart[data-product_id]'
			)
			.forEach((button) => {
				if (
					!(button instanceof window.HTMLAnchorElement) ||
					button.dataset.gtQuickAddReady === '1'
				) {
					return;
				}

				button.dataset.gtQuickAddReady = '1';
				button.addEventListener('click', handleHomepageQuickAdd, true);

				if (config.ajaxUrl) {
					button.dataset.gtFallbackUrl = button.href;
					button.href = '#gt-homepage';
			}
			});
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
