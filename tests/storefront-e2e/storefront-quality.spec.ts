import { expect, test, type Page } from '@playwright/test';

const requiredWidths = [1440, 1024, 768, 430, 390, 320] as const;

async function selectStoredMarket(page: Page, countryCode: string) {
  await page.addInitScript((code) => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify(code));
  }, countryCode);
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
  });
}
