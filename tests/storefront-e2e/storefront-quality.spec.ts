import { expect, test, type Page } from '@playwright/test';

const requiredWidths = [1440, 1024, 768, 430, 390, 320] as const;
const MOBILE_LCP_BUDGET_MS = 2_500;
const MOBILE_CLS_BUDGET = 0.1;
const MOBILE_INTERACTION_BUDGET_MS = 200;
const INITIAL_JS_ENCODED_BUDGET_BYTES = 650_000;
const CANONICAL_PROJECT_COUNT = 3;
const CANONICAL_MARKET_COUNT = 17;
const GLOBAL_PHONE_CODE_MINIMUM = 30;

async function selectStoredMarket(page: Page, countryCode: string) {
  await page.addInitScript((code) => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify(code));
  }, countryCode);
}

function watchClientRuntime(page: Page) {
  const issues: string[] = [];

  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('/assets/') && response.status() >= 400) {
      issues.push(`${response.status()} ${url}`);
    }
  });

  page.on('pageerror', (error) => {
    issues.push(`pageerror: ${error.message}`);
  });

  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (
      text.includes('Failed to load resource') ||
      text.includes('Refused to apply style') ||
      text.includes('Loading module')
    ) {
      issues.push(`console: ${text}`);
    }
  });

  return issues;
}

async function expectHealthyClientRuntime(page: Page, issues: string[]) {
  await page.waitForTimeout(250);
  expect(issues).toEqual([]);

  await expect(page.locator('[data-garhy-marquee-viewport]')).toBeVisible();
  await expect(page.locator('[data-garhy-launch-marquee]')).toBeVisible();
  await expect(page.locator('[data-garhy-marquee-toggle]')).toHaveCount(0);
}

async function expectCanonicalProjects(page: Page) {
  const cards = page.locator('[data-garhy-project]');
  await expect(cards).toHaveCount(CANONICAL_PROJECT_COUNT);

  const slugs = await cards.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute('data-garhy-project')),
  );
  expect(slugs).toEqual(['gt-marketplace', 'mostafa-amira-2026', 'garhy-telegram-automation']);

  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toContain('garhy-invite-v2-preview');
  expect(bodyText).not.toContain('garhy-invite-rewrite-qa');
  expect(bodyText).not.toContain('garhy-invite-v2-schema-probe');

  const providerLinks = await page.locator('a[href*="vercel.app"]').count();
  expect(providerLinks).toBe(0);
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
      }).observe({
        type: 'event',
        buffered: true,
        durationThreshold: 16,
      } as PerformanceObserverInit & { durationThreshold: number });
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
  await expect(page.locator('[data-garhy-marquee-toggle]')).toHaveCount(0);

  const firstTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(500);
  const secondTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(secondTransform).not.toBe(firstTransform);
  expect(secondTransform).not.toBe('none');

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
      const viewportElement = document.querySelector<HTMLElement>('[data-garhy-marquee-viewport]');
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

test('Arabic RTL storefront hydrates, keeps a continuous marquee, and exposes canonical work', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
  await expectHealthyClientRuntime(page, runtimeIssues);
  await expectCanonicalProjects(page);
  await expectNoHorizontalPageOverflow(page);
  await expectMarqueeNeverBlank(page);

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

test('LTR storefront hydrates and keeps continuous marquee with opposite floating actions', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'GB');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('ltr');
  await expectHealthyClientRuntime(page, runtimeIssues);
  await expectNoHorizontalPageOverflow(page);
  await expectMarqueeNeverBlank(page, 4_000);

  const bot = page.locator('[data-gt-bot-float]');
  const whatsapp = page.getByRole('link', { name: 'WhatsApp' });
  const [botBox, whatsappBox] = await Promise.all([bot.boundingBox(), whatsapp.boundingBox()]);
  expect(botBox).not.toBeNull();
  expect(whatsappBox).not.toBeNull();
  expect(botBox!.x).toBeLessThan(whatsappBox!.x);
});

test('mobile market selector exposes all 17 canonical countries after hydration', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');

  const trigger = page.getByRole('button', { name: 'اختر الدولة وعملة عرض الأسعار' }).first();
  await expect(trigger).toBeVisible();
  await trigger.click();

  const selector = page.locator('[data-garhy-market-selector]');
  await expect(selector).toBeVisible();
  await expect(selector).toHaveAttribute('data-market-count', String(CANONICAL_MARKET_COUNT));
  await expect(selector.locator('[data-market-code]')).toHaveCount(CANONICAL_MARKET_COUNT);

  for (const code of ['SA', 'AE', 'OM', 'KW', 'QA', 'BH', 'JO', 'DE', 'GB', 'CN', 'JP', 'MY']) {
    await expect(selector.locator(`[data-market-code="${code}"]`)).toHaveCount(1);
  }

  expect(runtimeIssues).toEqual([]);
  await selector.getByRole('button', { name: 'إغلاق' }).click();
  await expect(selector).toBeHidden();
});

test('registration exposes a broad international phone-code selector after hydration', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await tabs.nth(2).click();

  const phoneCountry = page.locator('#r-phone-country');
  const phoneInput = page.locator('#r-phone');
  await expect(phoneCountry).toBeVisible();
  await expect(phoneInput).toBeVisible();

  const options = phoneCountry.locator('option');
  expect(await options.count()).toBeGreaterThanOrEqual(GLOBAL_PHONE_CODE_MINIMUM);
  const optionText = await options.allTextContents();
  for (const dialCode of ['+966', '+971', '+968', '+20', '+44', '+1', '+86', '+81', '+91']) {
    expect(optionText.some((text) => text.includes(dialCode))).toBe(true);
  }

  await phoneCountry.selectOption('OM');
  await expect(phoneCountry).toHaveValue('OM');
  expect(runtimeIssues).toEqual([]);
});

test('reduced-motion preference stops non-essential marquee movement', async ({ page }) => {
  const runtimeIssues = watchClientRuntime(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
  expect(runtimeIssues).toEqual([]);

  const track = page.locator('[data-garhy-launch-marquee]');
  await expect(track).toBeVisible();
  await expect(page.locator('[data-garhy-marquee-toggle]')).toHaveCount(0);
  await page.waitForTimeout(200);
  const firstTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(700);
  const secondTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(secondTransform).toBe(firstTransform);
});

test('mobile performance stays inside release budgets under throttling', async ({ page }) => {
  const runtimeIssues = watchClientRuntime(page);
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
  await expect(page.locator('[data-garhy-marquee-viewport]')).toBeVisible();
  await expect(page.locator('[data-garhy-launch-marquee]')).toBeVisible();
  await expect(page.locator('[data-garhy-marquee-toggle]')).toHaveCount(0);
  await page.waitForTimeout(1_200);
  expect(runtimeIssues).toEqual([]);

  const snapshot = await page.evaluate(() => {
    const state = window as typeof window & {
      __garhyVitals?: { lcp: number; cls: number; interaction: number };
    };
    const scripts = (
      performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    ).filter((entry) => entry.initiatorType === 'script');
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
    const runtimeIssues = watchClientRuntime(page);
    await selectStoredMarket(page, 'SA');
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
    await page.goto('/');
    await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
    expect(runtimeIssues).toEqual([]);
    await expectNoHorizontalPageOverflow(page);
    await expect(page.locator('[data-garhy-marquee-viewport]')).toBeVisible();
    await expect(page.locator('[data-garhy-launch-marquee]')).toBeVisible();
    await expect(page.locator('[data-garhy-marquee-toggle]')).toHaveCount(0);
    await expect(page.locator('[data-gt-bot-float]')).toBeVisible();
    await expect(page.getByRole('link', { name: 'WhatsApp' })).toBeVisible();
    await page.screenshot({
      path: `storefront-test-results/home-rtl-${width}.png`,
      fullPage: true,
    });
  });
}
