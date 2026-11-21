import { expect, test } from "@playwright/test";

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1365, height: 768 },
];
const publicRoutes = ["/", "/catalog"];

for (const viewport of viewports) {
  for (const route of publicRoutes) {
    test(`${route} cumulative layout shift stays within budget on ${viewport.name}`, async ({ page }) => {
      await page.addInitScript(() => {
        window.__gtLayoutShiftEntries = [];
        if (typeof PerformanceObserver === "undefined") return;

        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.hadRecentInput) continue;
            window.__gtLayoutShiftEntries.push({
              value: entry.value,
              startTime: entry.startTime,
              sources: (entry.sources || []).map((source) => ({
                node: source.node?.outerHTML?.slice(0, 240) ?? null,
                previousRect: source.previousRect,
                currentRect: source.currentRect,
              })),
            });
          }
        });
        observer.observe({ type: "layout-shift", buffered: true });
      });

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("main")).toBeVisible();
      // Include hydration, deferred content and the mobile hero's first rotation.
      await page.waitForTimeout(8_000);

      const entries = await page.evaluate(() => window.__gtLayoutShiftEntries ?? []);
      const cls = (() => {
        let maximumSessionValue = 0;
        let sessionValue = 0;
        let sessionStart = 0;
        let previousShiftTime = 0;

        for (const entry of entries.sort((a, b) => a.startTime - b.startTime)) {
          const startsNewSession =
            sessionValue === 0 ||
            entry.startTime - previousShiftTime >= 1_000 ||
            entry.startTime - sessionStart >= 5_000;

          if (startsNewSession) {
            maximumSessionValue = Math.max(maximumSessionValue, sessionValue);
            sessionValue = entry.value;
            sessionStart = entry.startTime;
          } else {
            sessionValue += entry.value;
          }

          previousShiftTime = entry.startTime;
        }

        return Math.max(maximumSessionValue, sessionValue);
      })();

      expect(cls, `CLS ${route} ${viewport.name}=${cls}; entries=${JSON.stringify(entries)}`).toBeLessThanOrEqual(0.1);
    });
  }
}

test("mobile hero height stays constant when the carousel advances", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const hero = page.locator("[data-home-auto-hero]");
  await expect(hero.locator("[data-home-hero-card]")).toBeVisible();
  const firstHeight = await hero.locator("[data-home-hero-card]").evaluate((node) => node.getBoundingClientRect().height);
  await page.waitForTimeout(5_800);
  const nextHeight = await hero.locator("[data-home-hero-card]").evaluate((node) => node.getBoundingClientRect().height);
  expect(firstHeight).toBe(182);
  expect(nextHeight).toBe(182);
});

test("unknown product route returns HTTP 404 instead of a soft 404", async ({ page }) => {
  const response = await page.goto("/product/gt-audit-nonexistent-product-404");
  expect(response?.status()).toBe(404);
});
