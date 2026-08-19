import { expect, test, type Page } from '@playwright/test';

const requiredWidths = [1440, 1024, 768, 430, 390, 320] as const;
const MOBILE_LCP_BUDGET_MS = 2_500;
const MOBILE_CLS_BUDGET = 0.1;
const MOBILE_INTERACTION_BUDGET_MS = 200;
const INITIAL_JS_ENCODED_BUDGET_BYTES = 650_000;

async function selectStoredMarket(page: Page, countryCode: string) {
  await page.addInitScript((code) => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify(code));
  }, countryCode);
}

async function installVitalsObserver(page: Page) {
  await page.addInitScript(() => {
    type GarhyVitals = { lcp: number; cls: number; interaction: number };
    const state = window as typeof window & { __garhyVitals?: GarhyVitals };
    state.__garhyVitals = { lcp: 0, cls: 0, interaction: 0 };

    if (PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          state.__garhyVitals!.lcp = Math.max(state.__garhyVitals!.lcp, entry.startTime);
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    }

    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
          if (!shift.hadRecentInput) {
            state.__garhyVitals!.cls += shift.value ?? 0;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    }

    if (PerformanceObserver.supportedEntryTypes.includes('event')) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const event = entry as PerformanceEntry & { duration: number; interactionId?: number };
          if ((event.interactionId ?? 0) > 0) {
            state.__garhyVitals!.interaction = Math.max(
              state.__garhyVitals!.interaction,
              event.duration,
            );
          }
        }
      }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    }
  });
}

async function expectNoHorizontalPageOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
    };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

async function expectMarqueeNeverBlank(page: Page, durationMs = 8_000) {
  const viewport = page.locator('[data-garhy-marquee-viewport]');
  const track = page.locator('[data-garhy-launch-marquee]');
  await expect(viewport).toBeVisible();
  await expect(track).toBeVisible();

  const firstTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(500);
  const secondTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(secondTransform).not.toBe(firstTransform);

  const adjacency = await page.evaluate(() => {
    const groups = Array.from(
      document.querySelectorAll<HTMLElement>('[data-garhy-marquee-group]'),
    ).map((element) => element.getBoundingClientRect());
    if (groups.length < 3) {
      return { count: groups.length, gaps: [Number.POSITIVE_INFINITY] };
    }
    return {
      count: groups.length,
      gaps: [groups[1].left - groups[0].right, groups[2].left - groups[1].right],
    };
  });
  expect(adjacency.count).toBeGreaterThanOrEqual(3);
  for (const gap of adjacency.gaps) {
    expect(Math.abs(gap)).toBeLessThanOrEqual(1.5);
  }

  const deadline = Date.now() + durationMs;
  while (Date.now() < deadline) {
    const hasVisibleContent = await page.evaluate(() => {
      const viewportElement = document.querySelector<HTMLElement>(
        '[data-garhy-marquee-viewport]',
      );
      const groups = Array.from(
        document.querySelectorAll<HTMLElement>('[data-garhy-marquee-group]'),
      );
      if (!viewportElement || groups.length === 0) return false;

      const viewportRect = viewportElement.getBoundingClientRect();
      return groups.some((group) => {
        const rect = group.getBoundingClientRect();
        return rect.right > viewportRect.left + 1 && rect.left < viewportRect.right - 1;
      });
    });
    expect(hasVisibleContent).toBe(true);
    await page.waitForTimeout(250);
  }
}

async function expectMarqueePauseResume(page: Page) {
  const track = page.locator('[data-garhy-launch-marquee]');
  const toggle = page.locator('[data-garhy-marquee-toggle]');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(150);
  const pausedTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(500);
  const stillPausedTransform = await track.evaluate(
    (element) => getComputedStyle(element).transform,
  );
  expect(stillPausedTransform).toBe(pausedTransform);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(500);
  const resumedTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(resumedTransform).not.toBe(stillPausedTransform);
}

test('Arabic RTL storefront keeps continuous marquee and opposite floating actions', async ({
  page,
}) => {
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
  await expectNoHorizontalPageOverflow(page);
  await expectMarqueeNeverBlank(page);
  await expectMarqueePauseResume(page);

  const bot = page.locator('[data-gt-bot-float]');
  const whatsapp = page.getByRole('link', { name: 'WhatsApp' });
  await expect(bot).toBeVisible();
  await expect(whatsapp).toBeVisible();

  const [botBox, whatsappBox] = await Promise.all([bot.boundingBox(), whatsapp.boundingBox()]);
  expect(botBox).not.toBeNull();
  expect(whatsappBox).not.toBeNull();
  expect(botBox!.x).toBeGreaterThan(whatsappBox!.x);

  await page.getByRole('button', { name: /فتح GT BOT|Open GT BOT/ }).click();
  await expect(page.getByRole('dialog', { name: 'GT BOT' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'GT BOT' })).toBeHidden();
});

test('LTR storefront keeps continuous marquee and opposite floating actions', async ({ page }) => {
  await selectStoredMarket(page, 'GB');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('ltr');
  await expectNoHorizontalPageOverflow(page);
  await expectMarqueeNeverBlank(page, 4_000);

  const bot = page.locator('[data-gt-bot-float]');
  const whatsapp = page.getByRole('link', { name: 'WhatsApp' });
  const [botBox, whatsappBox] = await Promise.all([bot.boundingBox(), whatsapp.boundingBox()]);
  expect(botBox).not.toBeNull();
  expect(whatsappBox).not.toBeNull();
  expect(botBox!.x).toBeLessThan(whatsappBox!.x);
});

test('reduced-motion preference stops non-essential marquee movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');

  const track = page.locator('[data-garhy-launch-marquee]');
  await expect(track).toBeVisible();
  await page.waitForTimeout(200);
  const firstTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(700);
  const secondTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(secondTransform).toBe(firstTransform);
});

test('mobile performance stays inside release budgets under throttling', async ({ page }) => {
  await selectStoredMarket(page, 'SA');
  await installVitalsObserver(page);
  await page.setViewportSize({ width: 390, height: 844 });

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 200_000,
    uploadThroughput: 100_000,
    connectionType: 'cellular4g',
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
  await expect(page.locator('[data-garhy-marquee-toggle]')).toBeVisible();
  await page.waitForTimeout(1_200);

  await page.locator('[data-garhy-marquee-toggle]').click();
  await page.waitForTimeout(500);

  const snapshot = await page.evaluate(() => {
    const state = window as typeof window & {
      __garhyVitals?: { lcp: number; cls: number; interaction: number };
    };
    const scripts = performance
      .getEntriesByType('resource')
      .filter((entry) => entry.initiatorType === 'script') as PerformanceResourceTiming[];
    return {
      lcp: state.__garhyVitals?.lcp ?? Number.POSITIVE_INFINITY,
      cls: state.__garhyVitals?.cls ?? Number.POSITIVE_INFINITY,
      interaction: state.__garhyVitals?.interaction ?? Number.POSITIVE_INFINITY,
      encodedJsBytes: scripts.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      scripts: scripts.map((entry) => ({
        name: entry.name,
        encodedBodySize: entry.encodedBodySize,
      })),
    };
  });

  console.info('GARHY mobile performance snapshot', JSON.stringify(snapshot, null, 2));
  expect(snapshot.lcp).toBeLessThanOrEqual(MOBILE_LCP_BUDGET_MS);
  expect(snapshot.cls).toBeLessThanOrEqual(MOBILE_CLS_BUDGET);
  expect(snapshot.interaction).toBeLessThanOrEqual(MOBILE_INTERACTION_BUDGET_MS);
  expect(snapshot.encodedJsBytes).toBeLessThanOrEqual(INITIAL_JS_ENCODED_BUDGET_BYTES);
});

for (const width of requiredWidths) {
  test(`storefront has no horizontal overflow at ${width}px`, async ({ page }) => {
    await selectStoredMarket(page, 'SA');
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
    await page.goto('/');
    await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
    await expectNoHorizontalPageOverflow(page);
    await expect(page.locator('[data-garhy-marquee-viewport]')).toBeVisible();
    await expect(page.locator('[data-garhy-marquee-toggle]')).toBeVisible();
    await expect(page.locator('[data-gt-bot-float]')).toBeVisible();
    await expect(page.getByRole('link', { name: 'WhatsApp' })).toBeVisible();
    await page.screenshot({
      path: `storefront-test-results/home-rtl-${width}.png`,
      fullPage: true,
    });
  });
}
