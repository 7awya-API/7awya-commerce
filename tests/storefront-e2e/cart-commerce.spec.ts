import { expect, test } from '@playwright/test';

test('WooCommerce cart initializes, adds, updates and removes a real Store API line', async ({
  page,
}) => {
  const runtimeIssues: string[] = [];
  page.on('pageerror', (error) => runtimeIssues.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeIssues.push(`console: ${message.text()}`);
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/catalog');

  const productCard = page.locator('[data-reference-product-card]:visible').first();
  await expect(productCard).toBeVisible();
  await productCard.getByRole('button', { name: /أضف إلى السلة|Add to cart/ }).click();

  const cartNavItem = page.locator('[data-mobile-nav-item="cart"]');
  await expect(cartNavItem).toContainText('1');
  await cartNavItem.locator('a').click();
  await expect(page).toHaveURL(/\/cart$/);

  const line = page.locator('[data-cart-line]');
  await expect(line).toHaveCount(1);
  await expect(line.locator('[data-cart-line-quantity]')).toHaveText('1');

  await line.getByRole('button', { name: /زيادة الكمية|Increase quantity/ }).click();
  await expect(line.locator('[data-cart-line-quantity]')).toHaveText('2');

  await line.getByRole('button', { name: /تقليل الكمية|Decrease quantity/ }).click();
  await expect(line.locator('[data-cart-line-quantity]')).toHaveText('1');

  await line.getByRole('button', { name: /إزالة المنتج|Remove item/ }).click();
  await expect(line).toHaveCount(0);
  await expect(page.locator('[data-reference-empty-cart]:visible')).toBeVisible();
  expect(runtimeIssues).toEqual([]);
});
