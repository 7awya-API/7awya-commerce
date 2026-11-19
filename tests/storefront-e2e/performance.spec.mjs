import { expect, test } from "@playwright/test";

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1365, height: 768 },
];

for (const viewport of viewports) {
  test(`home cumulative layout shift stays within budget on ${viewport.name}`, async ({ page }) => {
    await page.addInitScript(() => {
      window.__gtLayoutShiftEntries = [];
      if (typeof PerformanceObserver === "undefined") return;

      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          window.__gtLayoutShiftEntries.push({
            value: entry.value,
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
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main")).toBeVisible();
    // Include hydration, deferred home sections and at least one hero rotation.
    await page.waitForTimeout(8_000);

    const entries = await page.evaluate(() => window.__gtLayoutShiftEntries ?? []);
    const cls = entries.reduce((total, entry) => total + entry.value, 0);
    expect(cls, `CLS ${viewport.name}=${cls}; entries=${JSON.stringify(entries)}`).toBeLessThanOrEqual(0.1);
  });
}
