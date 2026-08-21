import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const criticalRoutes = ['/', '/catalog', '/search', '/contact', '/auth'];

async function selectStoredMarket(page, countryCode) {
  await page.addInitScript((code) => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify(code));
  }, countryCode);
}

function blockingViolations(results) {
  return results.violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious',
  );
}

for (const route of criticalRoutes) {
  test(`axe has no serious or critical violations on ${route}`, async ({ page }) => {
    await selectStoredMarket(page, 'SA');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.locator('body')).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = blockingViolations(results);

    expect(
      blocking,
      blocking
        .map(
          (violation) =>
            `${violation.id} [${violation.impact}] ${violation.help}\n${violation.nodes
              .map((node) => `  ${node.target.join(' ')}: ${node.failureSummary ?? ''}`)
              .join('\n')}`,
        )
        .join('\n\n'),
    ).toEqual([]);
  });
}

test('axe has no serious or critical violations on the explicit LTR home surface', async ({ page }) => {
  await selectStoredMarket(page, 'SA');
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  const languageToggle = page.getByRole('button', {
    name: 'Switch the storefront to English',
  });
  await expect(languageToggle).toBeVisible();
  await languageToggle.click();
  await expect.poll(() => page.locator('html').getAttribute('dir')).toBe('ltr');

  const results = await new AxeBuilder({ page }).analyze();
  expect(blockingViolations(results)).toEqual([]);
});
