import { expect, test } from '@playwright/test';
import { about } from '../../src/content/about';
import { experiences } from '../../src/content/experiences';
import { now } from '../../src/content/now';
import { projects } from '../../src/content/projects';

// All-draft production: hero + Selected work + contact only; nav and links name only what exists; no dead links.
test.skip(({ isMobile }) => isMobile, 'HTML is the same for both projects');
test.skip(about.status === 'published' || now.status === 'published' || experiences.some(e => e.status === 'published') || projects.some(p => p.status === 'published'), 'only meaningful while everything is a draft');

test('home keeps the hero, Selected work and contact; nav lists only existing sections', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main section[id], main section[class]')).toHaveCount(2); // hero + projects
  for (const id of ['experience', 'about', 'now']) await expect(page.locator(`#${id}`)).toHaveCount(0);
  await expect(page.locator('#projects')).toBeVisible();
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page.locator('.site-nav-list a')).toHaveText([/^01\s*projects$/, /^résumé/]);
  await expect(page.locator('.site-nav-flag, .section-flag')).toHaveCount(0);
});

test('no link on any public route is dead', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const route of ['/', '/projects']) {
    await page.goto(route);
    const hrefs = await page.locator('a[href]').evaluateAll(links => links.map(link => link.getAttribute('href') ?? ''));
    for (const href of new Set(hrefs)) {
      expect(href, `${route}: link to the hidden About page`).not.toMatch(/^\/about(\/|#|$)/);
      if (href.startsWith('#') || (href.startsWith('/#') && route === '/')) {
        const id = href.slice(href.indexOf('#') + 1);
        if (id !== 'top') expect(await page.locator(`[id="${id}"]`).count(), `${route}: ${href} has a target`).toBeGreaterThan(0);
      } else if (href.startsWith('/') && !seen.has(href)) {
        seen.add(href);
        expect((await request.get(href)).status(), `${route}: ${href}`).toBe(200);
      }
    }
  }
});

test('/about is a 404 in production, with no page content', async ({ request }) => {
  const response = await request.get('/about');
  expect(response.status()).toBe(404);
  expect(await response.text()).not.toContain('About me.');
});
