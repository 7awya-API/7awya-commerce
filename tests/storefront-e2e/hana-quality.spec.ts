import { expect, test, type Page } from '@playwright/test';

const widths = [320, 360, 390, 412, 430, 768, 1024, 1440];

async function expectSafeBounds(page: Page, selector: string, minimumVisible = 44) {
  const bounds = await page.locator(selector).evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const nav = document.querySelector('[data-reference-bottom-nav]');
    const navRect = nav?.getBoundingClientRect();
    return {
      x: rect.x,
      y: rect.y,
      right: rect.right,
      bottom: rect.bottom,
      visibleWidth: Math.min(innerWidth, rect.right) - Math.max(0, rect.x),
      height: rect.height,
      viewportHeight: innerHeight,
      navTop: navRect && navRect.height > 0 ? navRect.top : innerHeight,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  expect(bounds.visibleWidth).toBeGreaterThanOrEqual(minimumVisible - 1);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.bottom).toBeLessThanOrEqual(Math.min(bounds.navTop, bounds.viewportHeight));
  expect(bounds.overflow).toBe(0);
}

for (const language of ['ar', 'en']) {
  for (const width of widths) {
    test(`HANA ${language} ${width}px: bounds, keyboard, non-modal panel and focus`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((locale) => {
        localStorage.setItem('gt.ui-language.v1', locale);
        localStorage.setItem('rw_lang', locale);
        sessionStorage.setItem('hana-entered', '1');
      }, language);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
      const launcher = page.locator('[data-gt-bot-float]');
      await expect(launcher).toBeVisible();
      await expectSafeBounds(page, '[data-gt-bot-float]');
      await launcher.focus();
      await launcher.press('Enter');
      const panel = page.locator('[data-gt-bot-panel]');
      await expect(panel).toBeVisible();
      await expect(panel).toHaveAttribute('aria-modal', 'false');
      await expectSafeBounds(page, '[data-gt-bot-panel]');
      const close = panel.getByRole('button', {
        name: /إغلاق HANA|Close HANA/,
      });
      await expect(close).toBeFocused();
      const closeBox = await close.boundingBox();
      expect(closeBox?.width).toBeGreaterThanOrEqual(44);
      expect(closeBox?.height).toBeGreaterThanOrEqual(44);
      const input = panel.getByRole('textbox', { name: /HANA/ });
      await expect(input).toBeVisible();
      await input.fill(
        language === 'ar'
          ? 'رسالة عربية طويلة '.repeat(20)
          : 'Long English product query '.repeat(20),
      );
      await expectSafeBounds(page, '[data-gt-bot-panel]');
      await input.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(launcher).toBeFocused();
    });
  }
}

test('HANA repeated scroll sessions preserve a reachable edge and return in RTL and LTR', async ({
  page,
}) => {
  for (const locale of ['ar', 'en']) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((language) => {
      localStorage.setItem('gt.ui-language.v1', language);
      sessionStorage.setItem('hana-entered', '1');
    }, locale);
    await page.goto('/');
    const launcher = page.locator('[data-gt-bot-float]');
    await expect(launcher).toHaveAttribute('data-hana-motion', 'idle');
    for (let session = 0; session < 3; session++) {
      await page.evaluate(() => {
        window.scrollBy(0, 160);
      });
      await expect(launcher).toHaveAttribute('data-hana-motion', /hiding|peeking|returning/);
      await expectSafeBounds(page, '[data-gt-bot-float]');
      await expect(launcher).toHaveAttribute('data-hana-motion', 'idle');
    }
    // During sustained scroll, the 5-second peek must occur and stay reachable.
    const states = await page.evaluate(async () => {
      const seen: string[] = [];
      for (let i = 0; i < 44; i++) {
        window.scrollBy(0, i % 2 ? -40 : 40);
        await new Promise((resolve) => setTimeout(resolve, 130));
        seen.push(
          document.querySelector('[data-gt-bot-float]')?.getAttribute('data-hana-motion') || '',
        );
      }
      return seen;
    });
    expect(states).toContain('peeking');
    await expectSafeBounds(page, '[data-gt-bot-float]');
    await expect(launcher).toHaveAttribute('data-hana-motion', 'idle');
    await launcher.focus();
    await expectSafeBounds(page, '[data-gt-bot-float]');
  }
});

test('HANA reduced motion stops launcher and hero animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const launcher = page.locator('[data-gt-bot-float]');
  await expect(launcher).toBeVisible();
  await page.evaluate(() => window.scrollBy(0, 200));
  await expect(launcher).toHaveAttribute('data-hana-motion', 'idle');
  await launcher.click();
  await expect(page.locator('[data-gt-bot-panel]')).toBeVisible();
  const animations = await page
    .locator('[data-hana-panel-figure]')
    .evaluate((element) => getComputedStyle(element).animationName);
  expect(animations).toBe('none');
  await page.getByRole('button', { name: /إغلاق HANA|Close HANA/ }).click();
  const style = await launcher.evaluate((element) => ({
    animation: getComputedStyle(element).animationName,
    transition: getComputedStyle(element).transitionDuration,
  }));
  expect(style.animation).toBe('none');
  expect(style.transition).toBe('0s');
});

test('HANA remains operable after orientation changes and a short keyboard viewport', async ({
  page,
}) => {
  for (const locale of ['ar', 'en']) {
    await page.addInitScript((language) => {
      localStorage.setItem('gt.ui-language.v1', language);
      localStorage.setItem('rw_lang', language);
      sessionStorage.setItem('hana-entered', '1');
    }, locale);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('[data-gt-bot-float]').click();
    for (const viewport of [
      { width: 844, height: 390 },
      { width: 390, height: 360 },
      { width: 1024, height: 600 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      const panel = page.locator('[data-gt-bot-panel]');
      await expectSafeBounds(page, '[data-gt-bot-panel]');
      const input = panel.getByRole('textbox', { name: /HANA/ });
      await input.focus();
      await expect(input).toBeFocused();
      const box = await input.boundingBox();
      expect(box?.y).toBeGreaterThanOrEqual(0);
      expect((box?.y || 0) + (box?.height || 0)).toBeLessThanOrEqual(viewport.height);
      await input.fill(
        locale === 'ar' ? 'نص عربي طويل '.repeat(15) : 'Long English text '.repeat(15),
      );
    }
    await page.getByRole('textbox', { name: /HANA/ }).press('Escape');
    await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(0);
    await expect(page.locator('[data-gt-bot-float]')).toBeFocused();
  }
});

test('closing a pending HANA request cannot change a newly opened panel', async ({ page }) => {
  await page.goto('/');
  const launcher = page.locator('[data-gt-bot-float]');
  await launcher.click();
  const panel = page.locator('[data-gt-bot-panel]');
  const input = panel.getByRole('textbox', { name: /HANA/ });
  await expect(input).toBeVisible();
  let release: (() => void) | undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let intercepted: (() => void) | undefined;
  const requestStarted = new Promise<void>((resolve) => {
    intercepted = resolve;
  });
  await page.route('**/*', async (route) => {
    if (
      route.request().method() === 'POST' &&
      route.request().postData()?.includes('hana-cancellation-probe')
    ) {
      intercepted?.();
      await held;
      await route.abort('failed').catch(() => undefined);
    } else await route.continue();
  });
  await input.fill('hana-cancellation-probe');
  await panel.getByRole('button', { name: /إرسال|Send/ }).click();
  await requestStarted;
  const cancelled = page.waitForEvent('requestfailed', {
    predicate: (request) => Boolean(request.postData()?.includes('hana-cancellation-probe')),
  });
  await input.press('Escape');
  await expect(panel).toHaveCount(0);
  await launcher.click();
  await expect(panel).toBeVisible();
  release?.();
  await cancelled;
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
  await expect(panel).toHaveAttribute('data-hana-motion', 'idle');
  await expect(panel.getByRole('alert')).toHaveCount(0);
  await expect(panel.getByRole('textbox', { name: /HANA/ })).toBeEnabled();
});

for (const submitMethod of ['keyboard', 'button']) {
  test(`HANA ${submitMethod} submit preserves focus while pending and after failure`, async ({
    page,
  }) => {
    await page.goto('/');
    const launcher = page.locator('[data-gt-bot-float]');
    await launcher.click();
    const panel = page.locator('[data-gt-bot-panel]');
    const input = panel.getByRole('textbox', { name: /HANA/ });
    await expect(input).toBeVisible();
    let release: (() => void) | undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    let intercepted: (() => void) | undefined;
    const started = new Promise<void>((resolve) => {
      intercepted = resolve;
    });
    let requests = 0;
    await page.route('**/*', async (route) => {
      if (
        route.request().method() === 'POST' &&
        route.request().postData()?.includes('hana-focus-probe')
      ) {
        requests++;
        intercepted?.();
        await held;
        // A deliberate UI transport failure; this is not Commerce evidence.
        await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' });
      } else await route.continue();
    });
    try {
      await input.fill('hana-focus-probe');
      if (submitMethod === 'keyboard') await input.press('Enter');
      else await panel.getByRole('button', { name: /إرسال|Send/ }).click();
      await started;
      await expect(input).toBeEnabled();
      await expect(input).not.toBeEditable();
      await expect(input).toBeFocused();
      await input.press('Enter');
      expect(requests).toBe(1);
      release?.();
      await expect(panel.getByRole('alert')).toBeVisible();
      await expect(input).toBeEditable();
      await expect(input).toBeFocused();
      await input.press('Escape');
      await expect(launcher).toBeFocused();
    } finally {
      release?.();
    }
  });
}

test('cart-added during opening does not cancel the HANA panel', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-gt-bot-float]').click();
  // A UI event only: no cart mutation, checkout, order or payment is performed.
  await page.evaluate(() => window.dispatchEvent(new Event('gt:cart-item-added')));
  await expect(page.locator('[data-gt-bot-panel]')).toBeVisible();
});

test('HANA open-close cycles do not accumulate window/document listeners', async ({ page }) => {
  await page.addInitScript(() => {
    const tracked = new Map<EventTarget, Map<string, Set<EventListenerOrEventListenerObject>>>();
    const add = EventTarget.prototype.addEventListener;
    const remove = EventTarget.prototype.removeEventListener;
    const key = (type: string, options?: boolean | AddEventListenerOptions) =>
      `${type}:${typeof options === 'boolean' ? options : Boolean(options?.capture)}`;
    EventTarget.prototype.addEventListener = function (type, listener, options) {
      if (listener && (this === window || this === document)) {
        const events = tracked.get(this) || new Map();
        tracked.set(this, events);
        const listeners = events.get(key(type, options)) || new Set();
        events.set(key(type, options), listeners);
        listeners.add(listener);
      }
      return add.call(this, type, listener, options);
    };
    EventTarget.prototype.removeEventListener = function (type, listener, options) {
      if (listener) tracked.get(this)?.get(key(type, options))?.delete(listener);
      return remove.call(this, type, listener, options);
    };
    Object.defineProperty(window, '__hanaListenerCount', {
      value: () =>
        [...tracked.values()].reduce(
          (total, events) =>
            total + [...events.values()].reduce((sum, listeners) => sum + listeners.size, 0),
          0,
        ),
    });
  });
  await page.goto('/');
  const launcher = page.locator('[data-gt-bot-float]');
  const panel = page.locator('[data-gt-bot-panel]');
  // Warm the lazy conversation and auth SDK before measuring.
  await launcher.click();
  await expect(panel.getByRole('textbox', { name: /HANA/ })).toBeVisible();
  await panel.getByRole('button', { name: /إغلاق HANA|Close HANA/ }).click();
  const count = () =>
    page.evaluate(() =>
      (window as unknown as { __hanaListenerCount: () => number }).__hanaListenerCount(),
    );
  const before = await count();
  for (let i = 0; i < 20; i++) {
    await launcher.click();
    await panel.getByRole('button', { name: /إغلاق HANA|Close HANA/ }).press('Escape');
    await expect(launcher).toBeFocused();
  }
  expect(await count()).toBeLessThanOrEqual(before);
});

test('HANA panel has no serious or critical automated accessibility violations', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('[data-gt-bot-float]').click();
  await expect(
    page.locator('[data-gt-bot-panel]').getByRole('textbox', { name: /HANA/ }),
  ).toBeVisible();
  const moduleName = '@axe-core/playwright';
  const { default: AxeBuilder } = await import(moduleName);
  const result = await new AxeBuilder({ page }).include('[data-gt-bot-panel]').analyze();
  expect(
    result.violations.filter((violation: { impact: string }) =>
      ['serious', 'critical'].includes(violation.impact),
    ),
  ).toEqual([]);
});
