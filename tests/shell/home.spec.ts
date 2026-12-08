import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1440, 1920]) test(`home preview at ${width}px`, async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/home-preview');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Steven Jonathan');
  await expect(page.locator('#projects')).toContainText('WalletX'); // real data: the featured project leads Selected work
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await expect(page.locator('.experience-trigger strong').first()).toHaveCSS('font-size', width < 768 ? '22px' : '34px');
  await expect(page.locator('.home-projects')).toHaveCSS('font-family', /instrument/);
  const about = await page.locator('.about-statement').boundingBox();
  const location = await page.locator('.about-location').boundingBox();
  if (width >= 1024) expect(location?.x).toBe(about?.x);
  for (const name of ['Telkom Regional 4', 'DBS Foundation Coding Camp']) {
    const trigger = page.getByRole('button', { name: new RegExp(name) });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
  if (width === 390 || width === 1440) await page.screenshot({ path: info.outputPath(`home-${width}.png`), fullPage: true });
  expect(errors).toEqual([]);
});
