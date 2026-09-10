import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const criticalRoutes = ['/', '/catalog', '/search', '/contact', '/auth', '/cart'];
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function selectStoredMarket(page, countryCode) {
  await page.addInitScript((code) => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify(code));
  }, countryCode);
}

function wcagViolations(results) {
  return results.violations;
}

function formatViolations(violations) {
  return violations
    .map(
      (violation) =>
        `${violation.id} [${violation.impact}] ${violation.help}\n${violation.nodes
          .map((node) => `  ${node.target.join(' ')}: ${node.failureSummary ?? ''}`)
          .join('\n')}`,
    )
    .join('\n\n');
}

for (const route of criticalRoutes) {
  test(`axe has no serious or critical violations on ${route}`, async ({ page }) => {
    await selectStoredMarket(page, 'SA');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.locator('body')).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    const violations = wcagViolations(results);
    expect(violations, formatViolations(violations)).toEqual([]);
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

  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  const violations = wcagViolations(results);
  expect(violations, formatViolations(violations)).toEqual([]);
});

for (const mode of ['sunset', 'night']) {
  test(`axe WCAG AA has no violations across ${mode} commerce surfaces`, async ({ page }) => {
    await page.addInitScript((appearance) => {
      window.localStorage.setItem('theme', appearance);
      window.localStorage.setItem('rwgh.country.v1', JSON.stringify('SA'));
    }, mode);
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of ['/', '/catalog', '/cart']) {
      await page.goto(route);
      await expect.poll(() => page.locator('html').getAttribute('data-gt-appearance')).toBe(mode);
      const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      const violations = wcagViolations(results);
      expect(violations, `${mode} ${route}\n${formatViolations(violations)}`).toEqual([]);
    }
  });
}
