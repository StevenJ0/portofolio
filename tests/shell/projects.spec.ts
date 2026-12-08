import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1440, 1920]) test(`projects fixtures at ${width}px`, async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/projects-preview');
  await expect(page.getByRole('heading', { name: 'Projects', level: 1 })).toBeVisible();
  await expect(page.getByText('Hidden test draft')).toHaveCount(0);
  await expect(page.locator('.project-entry-domain')).toHaveCount(0); // no category in these fixtures: no domain block, no empty slot
  const entry = (await page.locator('.project-entry').first().boundingBox())!;
  const arrow = (await page.locator('.project-entry-arrow').first().boundingBox())!;
  expect(arrow.x + arrow.width).toBeCloseTo(entry.x + entry.width, 0); // the arrow keeps its column
  const headings = page.locator('.archive-year h2');
  await expect(headings).toHaveText(['2025', '2024']);
  await expect(headings.first()).toHaveCSS('height', width < 768 ? '48px' : '72px'); // V5 year numerals (Figma 149:89)
  const fonts = await page.locator('.project-entry').first().evaluate(element => {
    const clone = element.cloneNode(true) as HTMLElement;
    document.querySelector('main')?.appendChild(clone);
    const result = [getComputedStyle(element).fontFamily, getComputedStyle(clone).fontFamily];
    clone.remove();
    return result;
  });
  expect(fonts.every(font => font.includes('instrument'))).toBe(true);
  const first = page.getByRole('link', { name: 'A synthetic project for testing editorial article routes' });
  await expect(first).toHaveAttribute('href', '/projects-preview/phase3-fixture');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  if (width === 390 || width === 1440) await page.screenshot({ path: info.outputPath(`archive-${width}.png`), fullPage: true });
  await first.click();
  await expect(page.getByRole('heading', { level: 1, name: 'A synthetic project for testing editorial article routes' })).toBeVisible();
  await expect(page.getByText('This article is synthetic test content.', { exact: false })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Neutral placeholder for fixture' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'A second example' })).toBeVisible();
  await expect(page.locator('nav a[aria-current="page"]')).toHaveText('01 projects');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  if (width === 390) {
    expect(await page.locator('pre').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
    expect(await page.locator('.article-table').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
  }
  if (width === 390 || width === 1440) await page.screenshot({ path: info.outputPath(`detail-${width}.png`), fullPage: true });
  await page.getByRole('link', { name: '/projects / phase3-fixture' }).click(); // V5 crumb replaces "← Back to Projects"
  await expect(page.getByRole('heading', { name: 'Projects', level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});
