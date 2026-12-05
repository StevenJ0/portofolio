import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1440, 1920]) test(`about page at ${width}px`, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width, height: 900 });
  const response = await page.goto('/about');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About me.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('.editorial-nav a[aria-current="page"]')).toHaveText('About');
  await expect(page.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  await expect(page.locator('.about-section h2')).toHaveCount(4);
  await expect(page.locator('.about-page')).toHaveAttribute('data-copy-status', /draft|published/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  if (width === 1440) {
    expect((await page.locator('.about-intro').boundingBox())?.width).toBe(960);
    expect((await page.locator('.about-reading').boundingBox())?.width).toBe(720);
    await expect(page.locator('.about-intro h1')).toHaveCSS('line-height', '56px');
    await expect(page.locator('.about-lead')).toHaveCSS('line-height', '34px');
  }
  expect(errors).toEqual([]);
});

test('home links to the about page and back', async ({ page }) => {
  await page.goto('/home-preview');
  await page.getByRole('link', { name: 'More about me' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/$/);
});
