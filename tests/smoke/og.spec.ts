import { expect, test } from '@playwright/test';

test.skip(({ isMobile }) => isMobile, 'HTML is the same for both projects');

// The OG file is served, and each public page links it only as an absolute URL (so only when SITE_ORIGIN was set at build time;
// without it there is deliberately no og:image rather than a made-up domain). Absolute values are verified in unit tests.
test('og image is served and public pages reference it consistently', async ({ page, request }) => {
  const image = await request.get('/media/og-image.jpg');
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toBe('image/jpeg');
  for (const route of ['/', '/projects']) {
    await page.goto(route);
    const og = await page.locator('meta[property="og:image"]').evaluateAll(tags => tags.map(tag => tag.getAttribute('content')));
    const twitter = await page.locator('meta[name="twitter:image"]').evaluateAll(tags => tags.map(tag => tag.getAttribute('content')));
    expect(og.length, route).toBe(twitter.length);
    for (const url of [...og, ...twitter]) expect(url, route).toMatch(/^https?:\/\/[^/]+\/media\/og-image\.jpg$/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', og.length ? 'summary_large_image' : /summary/);
  }
});
