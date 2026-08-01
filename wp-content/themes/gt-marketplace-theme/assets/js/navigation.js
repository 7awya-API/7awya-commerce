(() => {
	'use strict';

	const root = document.documentElement;
	const backdrop = document.querySelector('[data-gt-panel-backdrop]');
	const megaMenu = document.querySelector('[data-gt-mega-menu]');
	const megaMenuToggle = document.querySelector('[data-gt-mega-menu-toggle]');
	const announcement = document.querySelector('[data-gt-announcement]');
	let activePanel = null;
	let lastPanelTrigger = null;

	const focusableSelector = [
		'a[href]',
		'button:not([disabled])',
		'input:not([disabled])',
		'select:not([disabled])',
		'textarea:not([disabled])',
		'[tabindex]:not([tabindex="-1"])',
	].join(',');

	const getFocusableElements = (container) =>
		Array.from(container.querySelectorAll(focusableSelector)).filter(
			(element) =>
				!element.hidden &&
				element.getAttribute('aria-hidden') !== 'true'
		);

	const ensureMainTarget = () => {
		const main = document.querySelector('main');
		if (main && !main.id) {
			main.id = 'gt-main-content';
		}
	};

	const setPanelTriggersExpanded = (panelId, expanded) => {
		document
			.querySelectorAll(`[data-gt-panel-open="${panelId}"]`)
			.forEach((trigger) =>
				trigger.setAttribute('aria-expanded', String(expanded))
			);
	};

	const closeMegaMenu = () => {
		if (!megaMenu || !megaMenuToggle) {
			return;
		}

		megaMenu.hidden = true;
		megaMenuToggle.setAttribute('aria-expanded', 'false');
		root.classList.remove('gt-mega-menu-open');
	};

	const closePanel = (restoreFocus = true) => {
		if (!activePanel) {
			return;
		}

		const panelId = activePanel.id;
		activePanel.hidden = true;
		activePanel.setAttribute('aria-hidden', 'true');
		setPanelTriggersExpanded(panelId, false);
		activePanel = null;
		root.classList.remove('gt-navigation-panel-open');

		if (backdrop) {
			backdrop.hidden = true;
		}

		if (
			restoreFocus &&
			lastPanelTrigger instanceof window.HTMLElement
		) {
			lastPanelTrigger.focus();
		}

		lastPanelTrigger = null;
	};

	const openPanel = (panelId, trigger = null) => {
		const panel = document.getElementById(panelId);
		if (!panel || !panel.matches('[data-gt-panel]')) {
			return;
		}

		if (activePanel && activePanel !== panel) {
			closePanel(false);
		}

		closeMegaMenu();
		activePanel = panel;
		lastPanelTrigger =
			trigger instanceof window.HTMLElement ? trigger : null;
		panel.hidden = false;
		panel.setAttribute('aria-hidden', 'false');
		setPanelTriggersExpanded(panelId, true);
		root.classList.add('gt-navigation-panel-open');

		if (backdrop) {
			backdrop.hidden = false;
		}

		window.requestAnimationFrame(() => {
			const focusable = getFocusableElements(panel);
			if (focusable.length > 0) {
				focusable[0].focus();
			}
		});
	};

	const toggleMegaMenu = () => {
		if (!megaMenu || !megaMenuToggle) {
			return;
		}

		const willOpen = megaMenu.hidden;
		megaMenu.hidden = !willOpen;
		megaMenuToggle.setAttribute('aria-expanded', String(willOpen));
		root.classList.toggle('gt-mega-menu-open', willOpen);

		if (willOpen) {
			const focusable = getFocusableElements(megaMenu);
			if (focusable.length > 0) {
				focusable[0].focus();
			}
		}
	};

	const dismissAnnouncement = () => {
		if (!announcement) {
			return;
		}

		announcement.hidden = true;
		try {
			window.sessionStorage.setItem(
				'gt-marketplace-announcement-dismissed',
				'1'
			);
		} catch {
			// Storage can be unavailable in privacy-restricted environments.
		}
	};

	ensureMainTarget();

	if (announcement) {
		try {
			if (
				window.sessionStorage.getItem(
					'gt-marketplace-announcement-dismissed'
				) === '1'
			) {
				announcement.hidden = true;
			}
		} catch {
			// The announcement remains visible when storage is unavailable.
		}
	}

	document.addEventListener('click', (event) => {
		const target = event.target;
		if (!(target instanceof window.Element)) {
			return;
		}

		const openTrigger = target.closest('[data-gt-panel-open]');
		if (openTrigger instanceof window.HTMLElement) {
			event.preventDefault();
			openPanel(openTrigger.dataset.gtPanelOpen || '', openTrigger);
			return;
		}

		if (target.closest('[data-gt-panel-close]')) {
			event.preventDefault();
			closePanel();
			return;
		}

		const switchTrigger = target.closest('[data-gt-panel-switch]');
		if (switchTrigger instanceof window.HTMLElement) {
			event.preventDefault();
			openPanel(switchTrigger.dataset.gtPanelSwitch || '', switchTrigger);
			return;
		}

		if (target.closest('[data-gt-mega-menu-toggle]')) {
			event.preventDefault();
			toggleMegaMenu();
			return;
		}

		if (target.closest('[data-gt-announcement-dismiss]')) {
			event.preventDefault();
			dismissAnnouncement();
			return;
		}

		if (target.closest('[data-gt-search-focus]')) {
			event.preventDefault();
			closePanel(false);
			const searchInput = document.getElementById(
				'gt-global-search-input'
			);
			if (searchInput instanceof window.HTMLInputElement) {
				searchInput.focus();
				searchInput.scrollIntoView({
					behavior: 'smooth',
					block: 'center',
				});
			}
			return;
		}

		if (backdrop && target === backdrop) {
			closePanel();
			return;
		}

		if (
			megaMenu &&
			!megaMenu.hidden &&
			megaMenuToggle &&
			!megaMenu.contains(target) &&
			!megaMenuToggle.contains(target)
		) {
			closeMegaMenu();
		}
	});

	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			if (activePanel) {
				closePanel();
				return;
			}

			if (megaMenu && !megaMenu.hidden) {
				closeMegaMenu();
				megaMenuToggle?.focus();
			}
			return;
		}

		if (event.key !== 'Tab' || !activePanel) {
			return;
		}

		const focusable = getFocusableElements(activePanel);
		if (focusable.length === 0) {
			event.preventDefault();
			return;
		}

		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		const activeElement = first.ownerDocument.activeElement;

		if (event.shiftKey && activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	});

	document.querySelectorAll('[data-gt-search-form]').forEach((form) => {
		form.addEventListener('submit', (event) => {
			if (!(form instanceof window.HTMLFormElement)) {
				return;
			}

			const input = form.querySelector('input[type="search"]');
			const status = form.querySelector('[data-gt-search-status]');
			const value =
				input instanceof window.HTMLInputElement
					? input.value.trim()
					: '';

			if ('' === value) {
				event.preventDefault();
				form.classList.add('is-error');
				form.removeAttribute('aria-busy');
				if (status) {
					status.textContent = form.dataset.errorMessage || '';
				}
				input?.focus();
				return;
			}

			form.classList.remove('is-error');
			form.setAttribute('aria-busy', 'true');
			if (status) {
				status.textContent = form.dataset.loadingMessage || '';
			}
		});
	});

	window.addEventListener('resize', () => {
		if (window.matchMedia('(max-width: 72rem)').matches) {
			closeMegaMenu();
		}
	});
})();
