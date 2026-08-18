import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.GARHY_INVITE_QA_URL || 'http://127.0.0.1:4174/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });

async function activeState() {
  return page.evaluate(() => {
    const dock = document.querySelector('.mobile-dock');
    const active = dock?.querySelector('a[aria-current="location"]');
    if (!dock || !active) return null;
    const dockRect = dock.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const style = getComputedStyle(dock);
    return {
      href: active.getAttribute('href'),
      ready: dock.dataset.activeReady,
      x: Number.parseFloat(style.getPropertyValue('--dock-active-x')),
      width: Number.parseFloat(style.getPropertyValue('--dock-active-width')),
      lineX: Number.parseFloat(style.getPropertyValue('--dock-line-x')),
      expectedX: activeRect.left - dockRect.left,
      expectedWidth: activeRect.width,
      expectedLineX: activeRect.left - dockRect.left + activeRect.width / 2 - 12
    };
  });
}

async function assertActive(href) {
  await page.waitForFunction(expected => {
    const active = document.querySelector('.mobile-dock a[aria-current="location"]');
    return active?.getAttribute('href') === expected;
  }, href);

  const state = await activeState();
  assert.ok(state, 'Mobile dock must expose an active navigation item.');
  assert.equal(state.ready, 'true', 'Mobile dock indicator must finish initial measurement.');
  assert.equal(state.href, href);
  assert.ok(Math.abs(state.x - state.expectedX) <= 1.5, `Indicator x drifted for ${href}.`);
  assert.ok(Math.abs(state.width - state.expectedWidth) <= 1.5, `Indicator width drifted for ${href}.`);
  assert.ok(Math.abs(state.lineX - state.expectedLineX) <= 1.5, `Indicator underline drifted for ${href}.`);
}

try {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.mobile-dock[data-active-ready="true"]');

  await assertActive('#rsvp');

  for (const href of ['#details', '#location', '#rsvp']) {
    await page.locator(`.mobile-dock a[href="${href}"]`).click();
    await assertActive(href);
    await page.waitForTimeout(1050);
    await assertActive(href);
  }

  await page.locator('[data-language-toggle]').click({ force: true });
  await page.waitForFunction(() => document.documentElement.dir === 'ltr');
  await page.waitForTimeout(50);
  await assertActive('#rsvp');

  await page.setViewportSize({ width: 430, height: 900 });
  await page.waitForTimeout(50);
  await assertActive('#rsvp');

  await page.evaluate(() => {
    document.querySelector('#location')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await page.waitForTimeout(250);
  await assertActive('#location');

  console.log(JSON.stringify({
    ok: true,
    viewport: '390x844 -> 430x900',
    clickSequence: ['#details', '#location', '#rsvp'],
    rtlLtrGeometry: 'verified',
    manualScrollSync: 'verified'
  }, null, 2));
} finally {
  await browser.close();
}
