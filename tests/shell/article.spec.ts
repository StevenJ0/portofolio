import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) test(`MDX fixture renders and reflows at ${width}px`, async ({ page }, info) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/article-preview');
  await expect(page.getByRole('heading', { name: 'Article component fixture' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Example heading' })).toBeVisible();
  await expect(page.locator('article p code')).toHaveText('code');
  await expect(page.locator('article pre code')).toContainText('intentionally_long');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.locator('figure figcaption')).toContainText('fixture');
  await expect(page.getByRole('img', { name: 'Next.js logo' })).toBeVisible();
  expect(await page.getByRole('img', { name: 'Next.js logo' }).evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('article .article-note')).toContainText('Fixture note');
  await expect(page.locator('article blockquote')).toBeVisible();
  const question = page.locator('.article-question-text');
  await expect(question).toHaveCSS('font-size', width === 390 ? '23px' : '26px');
  await expect(question).toHaveCSS('line-height', width === 390 ? '31px' : '35px');
  await expect(question).toHaveCSS('font-weight', '600');
  await expect(question).toHaveCSS('letter-spacing', width === 390 ? '-0.5px' : '-0.6px');
  await expect(question).toHaveCSS('color', 'rgb(75, 89, 68)');
  expect(await question.evaluate(e => getComputedStyle(e).fontFamily)).toContain('manrope');
  await expect(page.locator('.article-question-support')).toHaveCSS('font-size', '14px');
  await expect(page.locator('.article-question-support')).toHaveCSS('line-height', '22px');
  await expect(page.locator('.article-question-support')).toHaveCSS('color', 'rgb(101, 96, 87)');
  await page.locator('.article-question').screenshot({ path: info.outputPath(`question-${width}.png`) });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  if (width === 390) {
    expect(await page.locator('pre').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
    expect(await page.locator('.article-table').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
  }
  await page.locator('article').screenshot({ path: info.outputPath(`article-${width}.png`) });
});
