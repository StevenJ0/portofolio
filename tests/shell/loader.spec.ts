import { expect, test } from '@playwright/test';

test('published MDX loader renders real module and rejects unavailable entries', async ({ page }) => {
  const response = await page.goto('/loader-preview');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Internal fixture' })).toBeVisible();
  await expect(page.getByText('This is an illustrative fixture and is not a public case study.')).toBeVisible();
  await expect(page.getByText('All rejection checks passed.')).toBeVisible();
});
