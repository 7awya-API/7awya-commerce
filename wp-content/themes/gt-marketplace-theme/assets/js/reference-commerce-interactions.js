(() => {
	'use strict';

	const config = window.GT_REFERENCE_UI || {};
	const reducedMotion = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;
	const finePointer = window.matchMedia(
		'(hover: hover) and (pointer: fine)'
	).matches;
	const isRtl = document.documentElement.dir === 'rtl';

	function visibleLinks(panel) {
		return [...panel.querySelectorAll('a[href]')].filter(
			(link) => !link.hidden && link.offsetParent !== null
		);
	}

	function searchPromptTerms() {
		const seen = new Set();
		const names = [
			...(Array.isArray(config.categories) ? config.categories : []),
			...(Array.isArray(config.brands) ? config.brands : []),
		]
			.map((item) => String(item?.name || '').trim())
			.filter((name) => {
				if (!name) {
					return false;
				}
				const locale = String(config.locale || '')
					.trim()
					.replace(/_/g, '-');
				let key;
				try {
					key = name.toLocaleLowerCase(locale || undefined);
				} catch (_) {
					key = name.toLowerCase();
				}
				if (seen.has(key)) {
					return false;
				}
				seen.add(key);
				return true;
			});

		return names.slice(0, 10);
	}

	function initAnimatedSearchPrompt() {
		const form = document.querySelector(
			'.gt-global-search[data-gt-search-form]'
		);
		const input = form?.querySelector('input[type="search"]');
		if (
			!(form instanceof HTMLFormElement) ||
			!(input instanceof HTMLInputElement) ||
			form.querySelector('[data-gt-search-prompt]')
		) {
			return;
		}

		const terms = searchPromptTerms();
		if (!terms.length) {
			return;
		}

		const prompt = document.createElement('span');
		prompt.className = 'gt-search-prompt';
		prompt.dataset.gtSearchPrompt = '';
		prompt.setAttribute('aria-hidden', 'true');

		const prefix = document.createElement('span');
		prefix.className = 'gt-search-prompt__prefix';
		prefix.textContent = config.labels?.searchPrefix || 'بحث عن';

		const term = document.createElement('span');
		term.className = 'gt-search-prompt__term';
		term.textContent = terms[0];
		prompt.append(prefix, term);
		input.insertAdjacentElement('afterend', prompt);

		const originalPlaceholder = input.getAttribute('placeholder') || '';
		let index = 0;
		let interval = 0;
		let swapTimer = 0;

		const canShow = () =>
			input.ownerDocument.activeElement !== input &&
			input.value.trim() === '';
		const sync = () => {
			const show = canShow();
			prompt.classList.toggle('is-hidden', !show);
			input.setAttribute('placeholder', show ? '' : originalPlaceholder);
		};

		const rotate = () => {
			if (reducedMotion || terms.length < 2) {
				return;
			}
			interval = window.setInterval(() => {
				if (!canShow() || document.hidden) {
					return;
				}
				term.classList.add('is-leaving');
				window.clearTimeout(swapTimer);
				swapTimer = window.setTimeout(() => {
					index = (index + 1) % terms.length;
					term.textContent = terms[index];
					term.classList.remove('is-leaving');
					term.classList.add('is-entering');
					requestAnimationFrame(() =>
						requestAnimationFrame(() =>
							term.classList.remove('is-entering')
						)
					);
				}, 140);
			}, 1000);
		};

		input.addEventListener('focus', sync);
		input.addEventListener('input', sync);
		input.addEventListener('blur', sync);
		window.addEventListener('pageshow', sync);
		document.addEventListener('visibilitychange', sync);
		window.addEventListener(
			'pagehide',
			() => {
				window.clearInterval(interval);
				window.clearTimeout(swapTimer);
			},
			{ once: true }
		);

		sync();
		rotate();
	}

	function enhanceSearchAccessibility() {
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

		const syncPanel = () => {
			const panel = form.querySelector('[data-gt-search-suggestions]');
			if (!(panel instanceof HTMLElement)) {
				return;
			}
			if (!panel.id) {
				panel.id = 'gt-global-search-suggestions';
			}
			input.setAttribute('aria-controls', panel.id);
			input.setAttribute('aria-autocomplete', 'list');
			input.setAttribute('aria-expanded', String(!panel.hidden));
			panel.setAttribute('role', 'listbox');
			visibleLinks(panel).forEach((link) =>
				link.setAttribute('role', 'option')
			);
		};

		const focusAt = (panel, index) => {
			const links = visibleLinks(panel);
			if (!links.length) {
				return;
			}
			links[(index + links.length) % links.length].focus();
		};

		input.addEventListener('keydown', (event) => {
			const panel = form.querySelector('[data-gt-search-suggestions]');
			if (!(panel instanceof HTMLElement) || panel.hidden) {
				return;
			}
			if (event.key === 'ArrowDown') {
				event.preventDefault();
				focusAt(panel, 0);
			} else if (event.key === 'ArrowUp') {
				event.preventDefault();
				focusAt(panel, -1);
			}
		});

		form.addEventListener('keydown', (event) => {
			const panel = form.querySelector('[data-gt-search-suggestions]');
			const target = event.target;
			if (
				!(panel instanceof HTMLElement) ||
				!(target instanceof HTMLAnchorElement) ||
				!panel.contains(target)
			) {
				return;
			}
			const links = visibleLinks(panel);
			const index = links.indexOf(target);
			if (index < 0) {
				return;
			}
			if (event.key === 'ArrowDown') {
				event.preventDefault();
				focusAt(panel, index + 1);
			} else if (event.key === 'ArrowUp') {
				event.preventDefault();
				if (index === 0) {
					input.focus();
				} else {
					focusAt(panel, index - 1);
				}
			} else if (event.key === 'Escape') {
				event.preventDefault();
				panel.hidden = true;
				input.focus();
			}
		});

		const observer = new MutationObserver(syncPanel);
		observer.observe(form, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeFilter: ['hidden'],
		});
		syncPanel();
	}

	function buildMobileDrilldown() {
		const host = document.querySelector(
			'#gt-mobile-navigation .gt-navigation-panel__categories'
		);
		const tree = Array.isArray(config.navigationTree)
			? config.navigationTree
			: [];
		if (
			!(host instanceof HTMLElement) ||
			!tree.length ||
			host.dataset.gtDrilldownReady === '1'
		) {
			return;
		}
		host.dataset.gtDrilldownReady = '1';

		const title = document.createElement('h3');
		title.textContent = config.labels?.categories || 'الأقسام';
		const stack = document.createElement('div');
		stack.className = 'gt-mobile-drilldown';
		stack.dataset.gtMobileDrilldown = '';

		const makeView = (category, isRoot = false) => {
			const view = document.createElement('section');
			view.className = `gt-mobile-drilldown__view${isRoot ? ' is-active' : ''}`;
			view.hidden = !isRoot;

			if (!isRoot) {
				const header = document.createElement('div');
				header.className = 'gt-mobile-drilldown__header';
				const back = document.createElement('button');
				back.type = 'button';
				back.className = 'gt-mobile-drilldown__back';
				back.textContent = config.labels?.back || 'رجوع';
				const all = document.createElement('a');
				all.href = category.url;
				all.textContent = `${config.labels?.viewAll || 'عرض الكل'}: ${category.name}`;
				header.append(back, all);
				view.append(header);
				back.addEventListener('click', () => {
					view.hidden = true;
					view.classList.remove('is-active');
					const parent = stack.querySelector(
						`[data-gt-drilldown-view="${category.parentKey || 'root'}"]`
					);
					if (parent instanceof HTMLElement) {
						parent.hidden = false;
						parent.classList.add('is-active');
						parent
							.querySelector(
								`[data-gt-drilldown-open="${category.key}"]`
							)
							?.focus();
					}
				});
			}

			const list = document.createElement('div');
			list.className = 'gt-mobile-drilldown__list';
			let items = tree;
			if (!isRoot) {
				items = Array.isArray(category.children)
					? category.children
					: [];
			}

			items.forEach((item, index) => {
				if (!item?.name || !item?.url) {
					return;
				}
				const key = isRoot
					? `root-${index}`
					: `${category.key}-${index}`;
				item.key = key;
				item.parentKey = isRoot ? 'root' : category.key;
				const row = document.createElement('div');
				row.className = 'gt-mobile-drilldown__row';
				const link = document.createElement('a');
				link.href = item.url;
				link.textContent = item.name;
				row.append(link);

				if (Array.isArray(item.children) && item.children.length) {
					const open = document.createElement('button');
					open.type = 'button';
					open.dataset.gtDrilldownOpen = key;
					open.setAttribute(
						'aria-label',
						`${config.labels?.openCategory || 'فتح'} ${item.name}`
					);
					open.innerHTML = '<span aria-hidden="true">›</span>';
					row.append(open);
					const childView = makeView(item, false);
					childView.dataset.gtDrilldownView = key;
					stack.append(childView);
					open.addEventListener('click', () => {
						const current = open.closest(
							'.gt-mobile-drilldown__view'
						);
						if (current instanceof HTMLElement) {
							current.hidden = true;
							current.classList.remove('is-active');
						}
						childView.hidden = false;
						childView.classList.add('is-active');
						childView.querySelector('button, a')?.focus();
					});
				}
				list.append(row);
			});

			view.append(list);
			return view;
		};

		const rootView = makeView({ key: 'root', children: tree }, true);
		rootView.dataset.gtDrilldownView = 'root';
		stack.prepend(rootView);
		host.replaceChildren(title, stack);
	}

	function productIdFromCard(card) {
		const match = [...card.classList].find((name) =>
			/^post-\d+$/.test(name)
		);
		return String(
			card.querySelector('[data-product_id]')?.dataset.product_id ||
				match?.replace('post-', '') ||
				''
		);
	}

	async function fetchArchiveProducts(ids) {
		if (!config.storeApiProducts || !ids.length) {
			return [];
		}
		const url = new URL(config.storeApiProducts, window.location.origin);
		url.searchParams.set('include', ids.join(','));
		url.searchParams.set('per_page', String(Math.min(100, ids.length)));
		try {
			const response = await fetch(url.toString(), {
				credentials: 'same-origin',
				headers: { Accept: 'application/json' },
			});
			if (!response.ok) {
				return [];
			}
			const products = await response.json();
			return Array.isArray(products) ? products : [];
		} catch (_) {
			return [];
		}
	}

	function imageUrl(image) {
		return image?.thumbnail || image?.src || '';
	}

	function buildArchiveGallery(card, product) {
		const anchor = card.querySelector('a.woocommerce-LoopProduct-link');
		const currentMedia = anchor?.querySelector('.gt-loop-image-stack, img');
		const images = Array.isArray(product?.images)
			? product.images.filter((image) => imageUrl(image)).slice(0, 6)
			: [];
		if (
			!(anchor instanceof HTMLAnchorElement) ||
			!(currentMedia instanceof HTMLElement) ||
			images.length < 2
		) {
			return;
		}
		if (card.dataset.gtArchiveGalleryReady === '1') {
			return;
		}
		card.dataset.gtArchiveGalleryReady = '1';

		const gallery = document.createElement('span');
		gallery.className = 'gt-archive-gallery';
		gallery.setAttribute('aria-hidden', 'true');
		gallery.style.setProperty(
			'--gt-archive-gallery-count',
			String(images.length)
		);
		const track = document.createElement('span');
		track.className = 'gt-archive-gallery__track';
		gallery.append(track);

		images.forEach((image, index) => {
			const slide = document.createElement('span');
			slide.className = 'gt-archive-gallery__slide';
			const img = new Image();
			img.src = imageUrl(image);
			if (image.srcset) {
				img.srcset = image.srcset;
			}
			if (image.sizes) {
				img.sizes = image.sizes;
			}
			img.alt = image.alt || product.name || '';
			img.loading = index === 0 ? 'eager' : 'lazy';
			img.decoding = 'async';
			slide.append(img);
			track.append(slide);
		});

		currentMedia.replaceWith(gallery);

		if (finePointer) {
			return;
		}

		const dots = document.createElement('span');
		dots.className = 'gt-archive-gallery__dots';
		const dotNodes = images.map((_, index) => {
			const dot = document.createElement('i');
			if (index === 0) {
				dot.classList.add('is-active');
			}
			dots.append(dot);
			return dot;
		});
		gallery.append(dots);

		let moved = false;
		let startX = 0;
		gallery.addEventListener(
			'pointerdown',
			(event) => {
				if (event.pointerType === 'mouse') {
					return;
				}
				startX = event.clientX;
				moved = false;
			},
			{ passive: true }
		);
		gallery.addEventListener(
			'pointermove',
			(event) => {
				if (Math.abs(event.clientX - startX) > 8) {
					moved = true;
				}
			},
			{ passive: true }
		);
		anchor.addEventListener(
			'click',
			(event) => {
				if (!moved) {
					return;
				}
				event.preventDefault();
				event.stopPropagation();
				moved = false;
			},
			true
		);

		let raf = 0;
		gallery.addEventListener(
			'scroll',
			() => {
				if (raf) {
					return;
				}
				raf = requestAnimationFrame(() => {
					raf = 0;
					const width = Math.max(1, gallery.clientWidth);
					const index = Math.max(
						0,
						Math.min(
							images.length - 1,
							Math.round(Math.abs(gallery.scrollLeft) / width)
						)
					);
					dotNodes.forEach((dot, dotIndex) =>
						dot.classList.toggle('is-active', dotIndex === index)
					);
				});
			},
			{ passive: true }
		);
	}

	async function enhanceArchiveGalleries() {
		const cards = [
			...document.querySelectorAll(
				'.woocommerce ul.products li.product.gt-commerce-card'
			),
		];
		if (!cards.length) {
			return;
		}
		const records = cards
			.map((card) => ({ card, id: productIdFromCard(card) }))
			.filter((record) => record.id);
		const ids = [...new Set(records.map((record) => record.id))].slice(
			0,
			80
		);
		const products = await fetchArchiveProducts(ids);
		const map = new Map(
			products.map((product) => [String(product.id), product])
		);
		records.forEach(({ card, id }) =>
			buildArchiveGallery(card, map.get(id))
		);
	}

	function addNativeRailControls() {
		const selector =
			'.gt-reference-brand-rail, .gt-reference-product-rail, .gt-campaign-rail[data-gt-native-rail]';
		document.querySelectorAll(selector).forEach((rail) => {
			if (
				!(rail instanceof HTMLElement) ||
				rail.dataset.gtRailControlsReady === '1'
			) {
				return;
			}
			rail.dataset.gtRailControlsReady = '1';
			const controls = document.createElement('div');
			controls.className = 'gt-native-rail-controls';
			const previous = document.createElement('button');
			const next = document.createElement('button');
			previous.type = next.type = 'button';
			previous.setAttribute(
				'aria-label',
				config.labels?.previous || 'السابق'
			);
			next.setAttribute('aria-label', config.labels?.next || 'التالي');
			previous.innerHTML = '<span aria-hidden="true">‹</span>';
			next.innerHTML = '<span aria-hidden="true">›</span>';
			controls.append(previous, next);
			rail.before(controls);

			const move = (direction) => {
				const physicalDirection = isRtl ? direction * -1 : direction;
				rail.scrollBy({
					left: physicalDirection * rail.clientWidth * 0.82,
					behavior: reducedMotion ? 'auto' : 'smooth',
				});
			};
			previous.addEventListener('click', () => move(-1));
			next.addEventListener('click', () => move(1));

			const sync = () => {
				const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
				const offset = Math.abs(rail.scrollLeft);
				const overflowing = max > 4;
				previous.disabled = !overflowing || offset <= 4;
				next.disabled = !overflowing || offset >= max - 4;
			};
			rail.addEventListener('scroll', sync, { passive: true });
			window.addEventListener('resize', sync, { passive: true });
			sync();
		});
	}

	function enhanceFilterDrawerDismissal() {
		const panel = document.querySelector('[data-gt-filter-panel]');
		const close = panel?.querySelector('[data-gt-filter-close]');
		if (
			!(panel instanceof HTMLElement) ||
			!(close instanceof HTMLButtonElement)
		) {
			return;
		}
		const backdrop = document.createElement('button');
		backdrop.type = 'button';
		backdrop.className = 'gt-filter-backdrop';
		backdrop.setAttribute(
			'aria-label',
			config.labels?.closeFilters || 'إغلاق الفلاتر'
		);
		backdrop.tabIndex = -1;
		panel.before(backdrop);
		backdrop.addEventListener('click', () => close.click());
	}

	function removeUnverifiedCardClaims() {
		document
			.querySelectorAll('.gt-product-card__rating-empty')
			.forEach((node) => node.remove());
	}

	initAnimatedSearchPrompt();
	enhanceSearchAccessibility();
	buildMobileDrilldown();
	addNativeRailControls();
	enhanceFilterDrawerDismissal();
	removeUnverifiedCardClaims();
	enhanceArchiveGalleries();
})();
