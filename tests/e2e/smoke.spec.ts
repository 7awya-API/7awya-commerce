import { expect, test } from '@playwright/test';

test('front page renders the development announcement', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'GT Marketplace' })).toBeVisible();
  await expect(page.getByText('جارٍ تطوير المنصة حاليًا')).toBeVisible();
});
