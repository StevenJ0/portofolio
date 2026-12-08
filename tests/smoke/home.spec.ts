import { expect, test } from '@playwright/test';

test('home shell and sections remain usable; Experience and About are published, Now stays hidden', async ({ page, request }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  expect(await page.content()).not.toContain('Synthetic article for route testing');
  const rsc = await request.get('/?_rsc=review', { headers: { RSC: '1' } });
  expect(await rsc.text()).not.toContain('Synthetic article for route testing');
  for (const path of ['/home-preview', '/dialog-preview', '/home-fixture/in-progress', '/home-fixture/no-progress', '/home-fixture/no-experience']) expect((await request.get(path)).status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Steven Jonathan');
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  await expect(page.locator('#projects')).toBeVisible();
  // Experience and About are published; Now is a draft, so neither its section nor its nav item exists (all-draft.spec.ts covers the all-draft case).
  for (const id of ['experience', 'about']) await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.locator('#now')).toHaveCount(0);
  await expect(page.getByText('Previously at Telkom Regional 4')).toBeVisible();
  await expect(page.locator('.section-flag, .site-nav-flag')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'View all projects' })).toHaveAttribute('href', '/projects');
  await expect(page.getByRole('link', { name: 'View résumé' }).first()).toHaveAttribute('href', '/files/cv.pdf');
  const mobile = info.project.name === 'mobile';
  for (const id of ['projects', 'experience', 'about']) {
    if (mobile) await page.getByRole('button', { name: 'menu', exact: true }).click();
    const scope = mobile ? page.getByRole('dialog', { name: 'Menu' }) : page.getByRole('navigation', { name: 'Main navigation' });
    await scope.getByRole('link', { name: id, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  }
  await page.getByRole('link', { name: 'Selected work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.screenshot({ path: info.outputPath(`home-${info.project.name}.png`), fullPage: true });
  if (!mobile) await expect(page.locator('.site-nav-list a')).toHaveText([/^01\s*projects$/, /^02\s*experience$/, /^03\s*about$/, /^résumé/]);
  await expect(page.getByRole('button', { name: /Telkom Regional 4/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /DBS Foundation Coding Camp/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'More about me' })).toHaveAttribute('href', '/about');
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});
