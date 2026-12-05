import { expect, test } from '@playwright/test';

test('production projects excludes drafts and fixtures', async ({ page, request }) => {
  await page.goto('/projects');
  await expect(page.getByText('No projects have been published yet.')).toBeVisible();
  await expect(page.getByText('WalletX')).toHaveCount(0);
  await expect(page.locator('nav a[aria-current="page"]')).toHaveText('Projects');
  await expect(page).toHaveTitle('Projects — Steven Jonathan Sihombing');
  for (const path of ['/projects/walletx', '/projects/no-such-project', '/projects/phase3-fixture', '/projects/walletx?preview=true', '/projects-preview', '/projects-preview/phase3-fixture', '/loader-preview', '/article-preview', '/images/walletx.png', '/images/web-dashboard-ftth.png']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toContain('walletx');
  expect(sitemap).not.toContain('phase3-fixture');
});
