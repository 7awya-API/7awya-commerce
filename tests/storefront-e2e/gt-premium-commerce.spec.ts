import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'ar-SA' });

async function installLayoutShiftObserver(page: Page) {
  await page.addInitScript(() => {
    const state = window as typeof window & { __gtMotionCls?: number };
    state.__gtMotionCls = 0;
    if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) state.__gtMotionCls! += shift.value ?? 0;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

async function setAppearance(page: Page, mode: 'day' | 'night') {
  await page.evaluate((value) => window.localStorage.setItem('theme', value), mode);
  await page.reload();
  await expect.poll(() => page.locator('html').getAttribute('data-gt-appearance')).toBe(mode);
}

function allowsTwoAxisTouchScrolling(touchAction: string) {
  return (
    touchAction === 'manipulation' ||
    (touchAction.includes('pan-x') && touchAction.includes('pan-y'))
  );
}

test('GT discovery moves continuously while product rails stay user-driven with stable geometry', async ({
  page,
}) => {
  await installLayoutShiftObserver(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const discovery = page.locator('[data-gt-premium-discovery]:visible').first();
  await expect(discovery).toBeVisible();

  const interestRail = discovery.locator('[data-continuous-interest-rail]');
  await expect(interestRail).toBeVisible();
  await interestRail.scrollIntoViewIfNeeded();
  await expect(interestRail).toHaveAttribute('data-rail-motion-state', 'running');
  const initialScroll = await interestRail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(900);
  const movedScroll = await interestRail.evaluate((element) => element.scrollLeft);
  expect(Math.abs(movedScroll - initialScroll)).toBeGreaterThan(4);

  const copyWidths = await interestRail
    .locator('[data-continuous-copy]')
    .evaluateAll((copies) => copies.map((copy) => Math.round(copy.getBoundingClientRect().width)));
  expect(copyWidths).toHaveLength(2);
  expect(copyWidths[0]).toBe(copyWidths[1]);

  const hero = page.locator('[data-home-hero-card]');
  const firstBox = await hero.boundingBox();
  await page.waitForTimeout(5_200);
  const secondBox = await page.locator('[data-home-hero-card]').boundingBox();
  expect(firstBox?.height).toBe(secondBox?.height);
  expect(Math.round(secondBox?.height ?? 0)).toBe(174);

  for (const selector of ['.gt-interest-card:visible', '.gt-campaign-card:visible']) {
    const heights = await discovery
      .locator(selector)
      .evaluateAll((cards) =>
        cards.slice(0, 8).map((card) => Math.round(card.getBoundingClientRect().height)),
      );
    expect(heights.length).toBeGreaterThan(1);
    expect(new Set(heights).size).toBe(1);
  }

  await expect(discovery.locator('[data-continuous-product-rail]')).toHaveCount(0);

  const productRail = page.locator('[data-reference-commerce-rail-track]:visible').first();
  await expect(productRail).toBeVisible();
  const productGeometry = await productRail
    .locator('[data-reference-product-card]')
    .evaluateAll((cards) =>
      cards.slice(0, 8).map((card) => {
        const media = card.querySelector<HTMLElement>(':scope > div:first-child');
        const title = card.querySelector<HTMLElement>('[data-product-title-slot]');
        const price = card.querySelector<HTMLElement>('[data-product-price-slot]');
        const rating = card.querySelector<HTMLElement>('[data-product-rating-slot]');
        const metadata = card.querySelector<HTMLElement>('[data-product-metadata-slot]');
        return {
          card: Math.round(card.getBoundingClientRect().height),
          media: Math.round(media?.getBoundingClientRect().height ?? 0),
          title: Math.round(title?.getBoundingClientRect().height ?? 0),
          price: Math.round(price?.getBoundingClientRect().height ?? 0),
          rating: Math.round(rating?.getBoundingClientRect().height ?? 0),
          metadata: Math.round(metadata?.getBoundingClientRect().height ?? 0),
        };
      }),
    );
  expect(productGeometry.length).toBeGreaterThan(1);
  expect(new Set(productGeometry.map((geometry) => JSON.stringify(geometry))).size).toBe(1);
  expect(productGeometry[0]).toEqual({
    card: 286,
    media: 170,
    title: 32,
    price: 22,
    rating: 16,
    metadata: 18,
  });

  const productScrollBefore = await productRail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(850);
  const productScrollAfterIdle = await productRail.evaluate((element) => element.scrollLeft);
  expect(Math.abs(productScrollAfterIdle - productScrollBefore)).toBeLessThanOrEqual(1);

  const scrollability = await productRail.evaluate((element) => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(scrollability.scrollWidth).toBeGreaterThan(scrollability.clientWidth + 20);

  const manualProductScroll = await productRail.evaluate(async (element) => {
    const before = element.scrollLeft;
    let after = before;
    for (const delta of [180, -180]) {
      element.scrollBy({ left: delta, behavior: 'instant' });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      after = element.scrollLeft;
      if (Math.abs(after - before) > 80) break;
    }
    return { before, after };
  });
  expect(Math.abs(manualProductScroll.after - manualProductScroll.before)).toBeGreaterThan(80);

  await page.evaluate(() => {
    (window as typeof window & { __gtMotionCls?: number }).__gtMotionCls = 0;
  });
  const beforeTop = await discovery.evaluate((element) => element.getBoundingClientRect().top);
  await page.waitForTimeout(1_300);
  const afterTop = await discovery.evaluate((element) => element.getBoundingClientRect().top);
  const motionCls = await page.evaluate(
    () => (window as typeof window & { __gtMotionCls?: number }).__gtMotionCls ?? 0,
  );
  expect(Math.abs(afterTop - beforeTop)).toBeLessThanOrEqual(0.5);
  expect(motionCls).toBeLessThanOrEqual(0.001);
});

test('all horizontal and moving rails preserve vertical page touch scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const selectors = [
    '[data-continuous-interest-rail]:visible',
    '[data-continuous-campaign-rail]:visible',
    '[data-reference-commerce-rail-track]:visible',
    '[data-product-scroll-rail]:visible',
  ];

  for (const selector of selectors) {
    const rails = page.locator(selector);
    const count = await rails.count();
    if (count === 0) continue;
    for (let index = 0; index < Math.min(count, 3); index += 1) {
      const touchAction = await rails
        .nth(index)
        .evaluate((element) => getComputedStyle(element).touchAction);
      expect(
        allowsTwoAxisTouchScrolling(touchAction),
        `${selector} must allow vertical page gestures while retaining horizontal rail gestures`,
      ).toBe(true);
    }
  }

  const legacyHorizontalMarkers = page.locator('[data-reference-mobile-home] .touch-pan-x');
  const legacyCount = await legacyHorizontalMarkers.count();
  for (let index = 0; index < legacyCount; index += 1) {
    const touchAction = await legacyHorizontalMarkers
      .nth(index)
      .evaluate((element) => getComputedStyle(element).touchAction);
    expect(allowsTwoAxisTouchScrolling(touchAction)).toBe(true);
  }
});

test('continuous rail wraps without a visible reset', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const rail = page.locator('[data-continuous-interest-rail]:visible');
  await rail.scrollIntoViewIfNeeded();
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'running');
  const wrap = await rail.evaluate(async (element) => {
    const viewport = element.getBoundingClientRect();
    const firstCopy = element.querySelector<HTMLElement>('[data-continuous-copy="0"]');
    const cards = Array.from(
      element.querySelectorAll<HTMLElement>('[data-interest-key="computers"]'),
    );
    if (!firstCopy || cards.length !== 2) throw new Error('continuous copies are incomplete');

    const cycle = firstCopy.getBoundingClientRect().width;
    const reverse = element.getAttribute('data-rail-direction') === 'reverse';
    element.scrollLeft = reverse ? 2 : cycle - 2;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    const closestX = () =>
      Math.min(...cards.map((card) => Math.abs(card.getBoundingClientRect().left - viewport.left)));
    const before = closestX();
    const initialLoop = Number(element.getAttribute('data-rail-loop-count') || 0);
    await new Promise((resolve) => setTimeout(resolve, 450));
    return {
      before,
      after: closestX(),
      initialLoop,
      finalLoop: Number(element.getAttribute('data-rail-loop-count') || 0),
    };
  });

  expect(Math.abs(wrap.after - wrap.before)).toBeLessThan(16);
  expect(wrap.finalLoop).toBeGreaterThan(wrap.initialLoop);
});

test('touch pointer interaction pauses native rail motion and resumes only after interaction settles', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const rail = page.locator('[data-continuous-interest-rail]:visible');
  await rail.scrollIntoViewIfNeeded();
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'running');
  await rail.dispatchEvent('pointerdown', {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    clientX: 250,
    clientY: 500,
    buttons: 1,
  });
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'paused');

  const dragged = await rail.evaluate((element) => {
    const before = element.scrollLeft;
    const reverse = element.getAttribute('data-rail-direction') === 'reverse';
    element.scrollLeft += reverse ? -48 : 48;
    return { before, after: element.scrollLeft };
  });
  expect(Math.abs(dragged.after - dragged.before)).toBeGreaterThanOrEqual(47);

  await rail.dispatchEvent('pointerup', {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    clientX: 202,
    clientY: 500,
    buttons: 0,
  });
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'resuming');
  const settledScroll = await rail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(1_350);
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'running');
  await page.waitForTimeout(350);
  const resumedScroll = await rail.evaluate((element) => element.scrollLeft);
  expect(Math.abs(resumedScroll - settledScroll)).toBeGreaterThan(2);
});

test('reduced motion disables automatic rail movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const rail = page.locator('[data-continuous-interest-rail]:visible');
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'reduced');
  const before = await rail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(900);
  const after = await rail.evaluate((element) => element.scrollLeft);
  expect(after).toBe(before);
});

test('search visual and functional contract remains unchanged around the new masthead', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const mobileSearch = page.locator(
    '[data-reference-mobile-header] [data-global-smart-search-trigger]',
  );
  await expect(mobileSearch).toBeVisible();
  await expect
    .poll(async () =>
      mobileSearch.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          x: Math.round(rect.x),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          radius: style.borderRadius,
          alignItems: style.alignItems,
        };
      }),
    )
    .toEqual({
      x: 12,
      width: 366,
      height: 44,
      radius: '16px',
      alignItems: 'center',
    });
  await expect(mobileSearch.locator('[data-search-prefix]')).toHaveText('ابحث عن');
  await expect(mobileSearch.locator('[data-search-animation="typewriter"]')).toHaveAttribute(
    'data-search-category-count',
    '33',
  );
  await mobileSearch.click();
  const overlay = page.locator('[role="dialog"][aria-modal="true"]:visible');
  await expect(overlay).toBeVisible();
  await expect(overlay.locator('input')).toBeFocused();
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.reload();
  const desktopSearch = page.locator('[data-global-smart-search-trigger]:visible').first();
  await expect(desktopSearch).toBeVisible();
  const desktopGeometry = await desktopSearch.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      height: Math.round(rect.height),
      radius: getComputedStyle(element).borderRadius,
    };
  });
  expect(desktopGeometry).toEqual({ height: 48, radius: '16px' });
  await expect(desktopSearch.locator('[data-search-prefix]')).toHaveText('ابحث عن');
});

test('empty cart uses one accessible theme-aware coded illustration on mobile and desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/cart');

  const emptyCart = page.locator('[data-reference-empty-cart]:visible');
  await expect(emptyCart).toBeVisible();
  const illustration = emptyCart.locator('[data-coded-cart-illustration]');
  await expect(illustration).toBeVisible();
  await expect(illustration).toHaveAttribute('role', 'img');
  await expect(emptyCart.locator('[data-coded-cart-illustration] img')).toHaveCount(0);
  await expect(emptyCart.getByRole('link', { name: /ابدأ التسوق|Start shopping/ })).toBeVisible();

  const themeColors = new Set<string>();
  for (const mode of ['day', 'night'] as const) {
    await setAppearance(page, mode);
    const color = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--gt-cart-blue').trim(),
    );
    themeColors.add(color);
    await expect(page.locator('[data-reference-empty-cart]:visible')).toBeVisible();
  }
  expect(themeColors.size).toBe(3);

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.reload();
  const desktopCart = page.locator('[data-desktop-empty-cart]:visible');
  await expect(desktopCart).toBeVisible();
  await expect(desktopCart.locator('[data-coded-cart-illustration]')).toBeVisible();
});


test('campaign ticker moves slowly and keeps each zone linked to its own category', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const rail = page.locator('[data-continuous-campaign-rail]:visible');
  await expect(rail).toBeVisible();
  await rail.scrollIntoViewIfNeeded();
  await expect(rail).toHaveAttribute('data-auto-scroll-speed', '8');
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'running');

  const before = await rail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(1_000);
  const after = await rail.evaluate((element) => element.scrollLeft);
  expect(Math.abs(after - before)).toBeGreaterThan(4);

  const cards = rail.locator('a[data-campaign]');
  await expect(cards).toHaveCount(6);
  await expect(cards.filter({ has: page.locator('[data-campaign="electric"]') })).toHaveCount(0);
  await expect(rail.locator('a[data-campaign="electric"]').first()).toHaveAttribute(
    'href',
    '/catalog/electronics',
  );
  await expect(rail.locator('a[data-campaign="agro"]').first()).toHaveAttribute(
    'href',
    '/catalog/agricultural-seeds',
  );
  await expect(rail.locator('a[data-campaign="automotive"]').first()).toHaveAttribute(
    'href',
    '/catalog/automotive',
  );
  const touchAction = await rail.evaluate((element) => getComputedStyle(element).touchAction);
  expect(allowsTwoAxisTouchScrolling(touchAction)).toBe(true);
});

test('campaign ticker respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const rail = page.locator('[data-continuous-campaign-rail]:visible');
  await expect(rail).toBeVisible();
  await rail.scrollIntoViewIfNeeded();
  await expect(rail).toHaveAttribute('data-rail-motion-state', 'reduced');
  const before = await rail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(800);
  const after = await rail.evaluate((element) => element.scrollLeft);
  expect(Math.abs(after - before)).toBeLessThanOrEqual(1);
});
