import { expect, test } from '@playwright/test';

test('home shell, sections and dialog remain usable', async ({ page, request }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  expect(await page.content()).not.toContain('Synthetic article for route testing');
  const rsc = await request.get('/?_rsc=review', { headers: { RSC: '1' } });
  expect(await rsc.text()).not.toContain('Synthetic article for route testing');
  for (const path of ['/home-preview', '/dialog-preview']) expect((await request.get(path)).status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Steven Jonathan');
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  for (const id of ['projects', 'experience', 'about', 'now']) await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.getByRole('link', { name: 'View all projects' })).toHaveAttribute('href', '/projects');
  await expect(page.getByRole('link', { name: 'View résumé' }).first()).toHaveAttribute('href', '/files/cv.pdf');
  for (const [name, id] of [['Work', 'projects'], ['Experience', 'experience'], ['About', 'about'], ['Now', 'now']]) {
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  }
  await page.getByRole('link', { name: 'Selected work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.screenshot({ path: info.outputPath(`home-${info.project.name}.png`), fullPage: true });
  for (const name of ['Telkom Indonesia', 'DBS Foundation Coding Camp']) {
    const trigger = page.getByRole('button', { name: new RegExp(name) });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('The details of this experience are being prepared.')).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${name.startsWith('Telkom') ? 'telkom' : 'dbs'}-${info.project.name}.png`) });
    if (info.project.name === 'mobile') {
      const box = await dialog.boundingBox();
      expect(box?.width).toBe(390);
    }
    await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
  }
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});
