import { expect, test } from '@playwright/test';

const SLUGS = ['walletx', 'investsense-ai', 'rekan-wicara', 'dcf-2026', 'ftth-monitoring-dashboard', 'chatbot-kkn-undip'];

test('production projects lists the six published projects and every detail page is in the sitemap', async ({ page, request }) => {
  await page.goto('/projects');
  await expect(page.getByText('No projects have been published yet.')).toHaveCount(0);
  await expect(page.locator('.project-entry h3 a')).toHaveCount(SLUGS.length);
  await expect(page.locator('.project-entry-tag')).toHaveText(['In progress']);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const slug of SLUGS) {
    expect((await request.get(`/projects/${slug}`)).status(), slug).toBe(200);
    expect(sitemap, slug).toContain(`/projects/${slug}</loc>`);
  }
  expect(sitemap).not.toContain('/about');
  const about = await request.get('/about');
  expect(about.status()).toBe(200);
  expect(await about.text()).toMatch(/<meta name="robots" content="noindex/);
  await expect(page.locator('nav a[aria-current="page"]')).toHaveText('01 projects');
  await expect(page).toHaveTitle('Projects — Steven Jonathan Sihombing');
  for (const path of ['/projects/no-such-project', '/projects/phase3-fixture', '/projects-preview', '/projects-preview/phase3-fixture', '/loader-preview', '/article-preview', '/project-fixture/full', '/project-fixture/pending', '/project-fixture/minimal', '/project-fixture/archive', '/project-fixture/archive-empty', '/project-fixture/about-full', '/project-fixture/about-minimal', '/images/walletx.png', '/images/web-dashboard-ftth.png']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect(sitemap).not.toContain('phase3-fixture');
});
