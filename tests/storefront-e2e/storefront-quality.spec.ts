import { expect, test, type Page } from '@playwright/test';

const requiredWidths = [1440, 1024, 768, 430, 412, 390, 360, 320] as const;
const MOBILE_LCP_BUDGET_MS = 2_500;
const MOBILE_CLS_BUDGET = 0.05;
const MOBILE_INTERACTION_BUDGET_MS = 200;
const INITIAL_JS_ENCODED_BUDGET_BYTES = 650_000;
const CANONICAL_MARKET_CODES = [
  'SA',
  'AE',
  'EG',
  'KW',
  'QA',
  'OM',
  'BH',
  'MA',
  'DZ',
  'TN',
  'TR',
  'IT',
  'FR',
  'GB',
  'SE',
  'CZ',
  'CH',
  'CA',
  'US',
  'CN',
  'JP',
  'KR',
  'MY',
  'TW',
] as const;
const MARKETPLACE_CATEGORY_COUNT = 33;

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
    issues.push(`console: ${message.text()}`);
  });

  return issues;
}

async function expectAccessibleAuth(page: Page) {
  const moduleName = '@axe-core/playwright';
  const { default: AxeBuilder } = await import(moduleName);
  const result = await new AxeBuilder({ page }).analyze();
  expect(
    result.violations.filter((violation: { impact: string }) =>
      ['serious', 'critical'].includes(violation.impact),
    ),
  ).toEqual([]);
}

for (const width of [390, 1440]) {
  test(`stored English and UAE market hydrate across document reloads at ${width}px`, async ({
    page,
  }) => {
    const runtimeIssues = watchClientRuntime(page);
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      localStorage.setItem('rwgh.country.v1', JSON.stringify('AE'));
      localStorage.setItem('gt.ui-language.v1', 'en');
      localStorage.setItem('rw_lang', 'en');
    });
    for (const path of [
      '/',
      '/catalog',
      '/product/garhy-native-qa-1',
      '/cart',
      '/auth',
      '/account/orders',
    ]) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await expect(page.locator('[data-gt-bot-float]')).toBeVisible();
      if (path === '/account/orders') {
        await expect(page).toHaveURL(/\/auth\?next=%2Faccount%2Forders$/);
        await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
      }
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await expect(page.locator('[data-gt-bot-float]')).toBeVisible();
      if (path === '/account/orders') {
        await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
        await expectAccessibleAuth(page);
      }
    }
    expect(runtimeIssues).toEqual([]);
  });
}

for (const { width, height, language } of [
  { width: 320, height: 844, language: 'ar' },
  { width: 390, height: 844, language: 'en' },
  { width: 430, height: 900, language: 'ar' },
  { width: 844, height: 390, language: 'en' },
]) {
  test(`protected-route sign-in opens, reloads and restores focus at ${width}px in ${language}`, async ({
    page,
  }) => {
    const runtimeIssues = watchClientRuntime(page);
    await page.setViewportSize({ width, height });
    await selectStoredMarket(page, 'AE');
    await page.addInitScript((lang) => {
      localStorage.setItem('gt.ui-language.v1', lang);
      localStorage.setItem('rw_lang', lang);
    }, language);
    await page.goto('/account/orders');
    await expect(page).toHaveURL(/\/auth\?next=%2Faccount%2Forders$/);
    const dialog = page.getByRole('dialog');
    const googleName = language === 'ar' ? 'المتابعة باستخدام Google' : 'Continue with Google';
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: googleName, exact: true })).toBeVisible();
    await expect(dialog.locator('input[name="email"]')).toBeEditable();
    await expect(dialog.locator('input[name="password"]')).toBeEditable();
    await expectNoHorizontalPageOverflow(page);
    // Entry translation can introduce fractional bounding-box dimensions until it settles.
    await expect(dialog).toHaveCSS('transform', 'none');
    for (const control of await dialog.locator('button, input').all()) {
      const bounds = await control.boundingBox();
      expect(bounds?.width).toBeGreaterThanOrEqual(44);
      expect(bounds?.height).toBeGreaterThanOrEqual(44);
    }

    await page.reload();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: googleName, exact: true })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    const trigger = page.getByRole('button', {
      name: language === 'ar' ? 'تسجيل الدخول / إنشاء حساب' : 'Login / Sign up',
      exact: true,
    });
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: googleName, exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(runtimeIssues).toEqual([]);
  });
}

async function expectNoHorizontalPageOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

async function expectMobileChrome(page: Page) {
  await expect(page.locator('[data-reference-mobile-header]')).toBeVisible();
  await expect(page.locator('[data-reference-mobile-home]')).toBeVisible();
  await expect(page.locator('[data-reference-bottom-nav]')).toBeVisible();
  await expect(page.locator('[data-whatsapp-nav-trigger]')).toHaveCount(0);
  await expect(page.locator('[data-reference-bottom-nav] [data-mobile-nav-item]')).toHaveCount(5);
  await expect(page.locator('[data-garhy-marquee-viewport]')).toBeHidden();
}

async function expectDesktopMarquee(page: Page) {
  await expect(page.locator('[data-garhy-marquee-viewport]')).toBeVisible();
  await expect(page.locator('[data-garhy-launch-marquee]')).toBeVisible();
  await expect(page.locator('[data-garhy-marquee-toggle]')).toHaveCount(0);
  await expect(page.locator('[data-reference-mobile-header]')).toBeHidden();
  await expect(page.locator('[data-whatsapp-nav-trigger]')).toHaveCount(0);
}

async function expectMarketplaceDesktop(page: Page) {
  await expect(page.locator('[data-brand-hero]')).toBeVisible();
  await expect(page.locator('[data-marketplace-universe]')).toBeVisible();
  await expect(page.locator('[data-marketplace-category]')).toHaveCount(MARKETPLACE_CATEGORY_COUNT);
  for (const [key, label] of [
    ['agriculturalSeeds', 'Agricultural Seeds'],
    ['agriculturalPesticides', 'Agricultural Pesticides'],
    ['agriculturalMachinery', 'Agricultural Machinery'],
    ['irrigationEquipment', 'Irrigation Equipment'],
    ['automotive', 'Cars'],
    ['automotiveParts', 'Automotive Parts'],
  ] as const) {
    const category = page.locator(`[data-marketplace-category="${key}"]`);
    await expect(category).toHaveCount(1);
    await expect(category).toContainText(label);
  }
  await expect(page.locator('[data-garhy-project]')).toHaveCount(0);
  await expect(page.locator('a[href="/catalog"]').first()).toBeVisible();

  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toContain('garhy-invite-v2-preview');
  expect(bodyText).not.toContain('garhy-invite-rewrite-qa');
  expect(bodyText).not.toContain('garhy-invite-v2-schema-probe');
  await expect(page.locator('a[href*="vercel.app"]')).toHaveCount(0);
}

async function expectMarqueeNeverBlank(page: Page, durationMs = 4_000) {
  const viewport = page.locator('[data-garhy-marquee-viewport]');
  const track = page.locator('[data-garhy-launch-marquee]');
  await expect(viewport).toBeVisible();
  await expect(track).toBeVisible();

  const firstTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(500);
  const secondTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(secondTransform).not.toBe(firstTransform);
  expect(secondTransform).not.toBe('none');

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
          if (!shift.hadRecentInput) state.__garhyVitals!.cls += shift.value ?? 0;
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

test('Arabic mobile storefront hydrates with full-body HANA assistant', async ({ page }) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('rtl');
  await expectMobileChrome(page);
  await expectNoHorizontalPageOverflow(page);
  expect(runtimeIssues).toEqual([]);

  const hana = page.locator('[data-hana-fullbody-float]');
  await expect(hana).toBeVisible();
  await hana.click();
  await expect(page.locator('[data-gt-bot-panel]')).toBeVisible();
  await expect(page.locator('[data-hana-panel-figure]')).toBeVisible();
});

test('explicit English desktop storefront becomes LTR and keeps the continuous marketplace chrome', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  const languageToggle = page.getByRole('button', {
    name: 'Switch the storefront to English',
  });
  await expect(languageToggle).toBeVisible();
  await languageToggle.click();
  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('ltr');

  await expectDesktopMarquee(page);
  await expectMarqueeNeverBlank(page);
  await expectMarketplaceDesktop(page);
  await expectNoHorizontalPageOverflow(page);
  await expect(page.locator('[data-hana-fullbody-float]')).toBeVisible();
  await expect(page.locator('[data-hana-desktop-trigger]')).toBeVisible();
  expect(runtimeIssues).toEqual([]);
});

test('mobile market selector exposes all 24 canonical GToneMARKET markets', async ({ page }) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');

  const trigger = page.locator('[data-garhy-market-trigger]:visible');
  await expect(trigger).toHaveCount(1);
  await trigger.click();
  const selector = page.locator('[data-garhy-market-selector]');
  await expect(selector).toBeVisible();
  await expect(selector).toHaveAttribute(
    'data-market-count',
    String(CANONICAL_MARKET_CODES.length),
  );
  await expect(selector.locator('[data-market-code]')).toHaveCount(CANONICAL_MARKET_CODES.length);
  for (const code of CANONICAL_MARKET_CODES) {
    await expect(selector.locator(`[data-market-code="${code}"]`)).toHaveCount(1);
  }
  for (const unsupportedCode of ['DE', 'AU', 'BR', 'RU']) {
    await expect(selector.locator(`[data-market-code="${unsupportedCode}"]`)).toHaveCount(0);
  }
  await expect(selector.locator('[data-market-code="GB"]')).toContainText(
    /المملكة المتحدة \(إنجلترا\)|United Kingdom \(England\)/,
  );
  await page.screenshot({
    path: 'storefront-test-results/market-selector-24-390.png',
    fullPage: true,
  });
  expect(runtimeIssues).toEqual([]);
});

test('registration is email-only and does not expose phone controls', async ({ page }) => {
  const runtimeIssues = watchClientRuntime(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');
  await page.getByRole('button', { name: /تسجيل الدخول \/ إنشاء حساب|Login \/ Sign up/ }).click();

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();

  const form = page.locator('[data-registration-form]:visible');
  await expect(form).toBeVisible();
  await expect(form.locator('input[name="full_name"]')).toBeVisible();
  await expect(form.locator('input[name="email"]')).toHaveAttribute('type', 'email');
  await expect(form.locator('input[name="password"]')).toHaveAttribute('minlength', '8');
  await expect(form.locator('input[type="tel"]')).toHaveCount(0);
  await expect(form.locator('[data-phone-country-display]')).toHaveCount(0);
  expect(runtimeIssues).toEqual([]);
});

test('mobile homepage hero is arrowless and advances automatically every five seconds', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const hero = page.locator('[data-home-auto-hero]');
  await expect(hero).toBeVisible();
  await expect(hero).toHaveAttribute('data-auto-advance-ms', '5000');
  await expect(
    page.getByRole('button', { name: /Previous banner|Next banner|العرض السابق|العرض التالي/ }),
  ).toHaveCount(0);

  const currentDot = hero.locator('button[aria-current="true"]');
  await expect(currentDot).toHaveCount(1);
  const before = await currentDot.getAttribute('aria-label');
  await page.waitForTimeout(5_250);
  const after = await hero.locator('button[aria-current="true"]').getAttribute('aria-label');
  expect(after).not.toBe(before);
  expect(runtimeIssues).toEqual([]);
});

test('mobile search keeps the fixed Arabic prefix and types real categories in the vertical center', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const trigger = page.locator('[data-global-smart-search-trigger]:visible');
  const hint = trigger.locator('[data-search-animation="typewriter"]');
  const prefix = hint.locator('[data-search-prefix]');
  const term = hint.locator('[data-search-typed-category]');

  await expect(trigger).toHaveCount(1);
  await expect(hint).toBeVisible();
  await expect(prefix).toHaveText('ابحث عن');
  await expect(hint).toHaveAttribute('data-search-category-count', '33');
  await expect(hint).toHaveAttribute('data-search-type-ms', '72');
  await expect(hint).toHaveAttribute('data-search-delete-ms', '36');

  await expect
    .poll(async () => Number(await term.getAttribute('data-typed-length')))
    .toBeGreaterThan(0);

  const beforeText = (await term.textContent()) ?? '';
  expect(beforeText.length).toBeGreaterThan(0);
  await expect.poll(async () => (await term.textContent()) ?? '').not.toBe(beforeText);

  const typedColor = await term.evaluate((element) => getComputedStyle(element).color);
  expect(typedColor).toBe('rgb(23, 105, 224)');

  const centers = await Promise.all([trigger.boundingBox(), hint.boundingBox()]);
  expect(centers[0]).not.toBeNull();
  expect(centers[1]).not.toBeNull();
  const triggerCenter = centers[0]!.y + centers[0]!.height / 2;
  const hintCenter = centers[1]!.y + centers[1]!.height / 2;
  expect(Math.abs(triggerCenter - hintCenter)).toBeLessThanOrEqual(2);

  await page.screenshot({
    path: 'storefront-test-results/search-typewriter-390.png',
    fullPage: true,
  });
  expect(runtimeIssues).toEqual([]);
});

test('delivery location uses real browser geolocation and persists only a confirmed selection', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await page.context().grantPermissions(['geolocation'], { origin: 'http://127.0.0.1:4173' });
  await page.context().setGeolocation({ latitude: 25.2048, longitude: 55.2708 });
  await selectStoredMarket(page, 'AE');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await page.locator('[data-delivery-location-trigger]').click();
  await expect(page.locator('[data-delivery-location-dialog]')).toBeVisible();
  await page.locator('[data-use-current-location]').click();
  const selected = page.locator('[data-selected-delivery-location]');
  await expect(selected).toBeVisible();
  await expect(selected).toContainText('25.204800');
  await expect(selected).toContainText('55.270800');
  await expect(selected).toContainText('GPS');
  await page.screenshot({
    path: 'storefront-test-results/delivery-location-gps-390.png',
    fullPage: true,
  });

  await page.locator('[data-confirm-delivery-location]').click();
  await expect(page.locator('[data-delivery-location-dialog]')).toBeHidden();
  const stored = await page.evaluate(() =>
    JSON.parse(window.localStorage.getItem('gt-delivery-location') || '{}'),
  );
  expect(stored).toMatchObject({
    source: 'gps',
    latitude: 25.2048,
    longitude: 55.2708,
  });
  expect(runtimeIssues).toEqual([]);
});

test('day sunset and night appearance modes cycle coherently and persist the active design state', async ({
  page,
}) => {
  const runtimeIssues = watchClientRuntime(page);
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const root = page.locator('html');
  const toggle = page.locator('[data-appearance-toggle]:visible');
  await expect(toggle).toHaveCount(1);
  await expect.poll(() => root.getAttribute('data-gt-appearance')).toBe('day');
  await page.screenshot({ path: 'storefront-test-results/theme-day-390.png', fullPage: true });

  await toggle.click();
  await expect.poll(() => root.getAttribute('data-gt-appearance')).toBe('sunset');
  await page.screenshot({ path: 'storefront-test-results/theme-sunset-390.png', fullPage: true });

  await toggle.click();
  await expect.poll(() => root.getAttribute('data-gt-appearance')).toBe('night');
  await expect(root).toHaveClass(/dark/);
  await page.screenshot({ path: 'storefront-test-results/theme-night-390.png', fullPage: true });

  await toggle.click();
  await expect.poll(() => root.getAttribute('data-gt-appearance')).toBe('day');
  await expect(root).not.toHaveClass(/dark/);
  expect(runtimeIssues).toEqual([]);
});

test('reduced-motion preference stops non-essential desktop marquee movement', async ({ page }) => {
  const runtimeIssues = watchClientRuntime(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  await expectDesktopMarquee(page);
  const track = page.locator('[data-garhy-launch-marquee]');
  await page.waitForTimeout(200);
  const firstTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(700);
  const secondTransform = await track.evaluate((element) => getComputedStyle(element).transform);
  expect(secondTransform).toBe(firstTransform);
  expect(runtimeIssues).toEqual([]);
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
  await expectMobileChrome(page);
  await page.waitForTimeout(1_200);
  await page.locator('[data-global-smart-search-trigger]:visible').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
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
    await expectNoHorizontalPageOverflow(page);
    await expect(page.locator('[data-hana-fullbody-float]')).toBeVisible();

    if (width < 768) {
      await expectMobileChrome(page);
    } else {
      await expectDesktopMarquee(page);
      await expect(page.locator('[data-hana-desktop-trigger]')).toBeVisible();
    }

    expect(runtimeIssues).toEqual([]);
    await page.screenshot({
      path: `storefront-test-results/home-rtl-${width}.png`,
      fullPage: true,
    });
  });
}
