import { expect, test } from '@playwright/test';

// The Living Workspace poster is the LCP element, also on a repeat visit (fonts cached, so the first paint already
// has the final layout and the poster straddles the fold on phones). Regression: the video frame used to replace it.
// Depends on the hero's height: LCP counts only the part of an element inside the first viewport. At 390×844 the hero
// text (greeting, name, role, description, actions) pushes the stage down so that only part of the poster is above
// the fold, and the poster wins only while that visible part is larger than the H1 block. If the hero text grows
// (copy, font size, spacing) or the stage moves down, the H1 can legitimately become the LCP element: then check the
// layout change on purpose, measure where the stage sits, and update this test, rather than relax the assertion.
test('poster stays the LCP element on first and repeat visits', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __lcp: string[] };
    w.__lcp = [];
    new PerformanceObserver(list => { for (const entry of list.getEntries() as (PerformanceEntry & { element?: Element; url?: string })[]) w.__lcp.push(`${entry.element?.tagName} ${entry.url ?? ''}`); }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  for (const visit of ['first', 'repeat']) {
    await page.goto('/');
    await expect(page.locator('.workspace-video')).toHaveAttribute('data-shown', 'true'); // the video has painted its frame
    const candidates = await page.evaluate(() => (window as unknown as { __lcp: string[] }).__lcp);
    expect(candidates.at(-1), `${visit} visit: ${candidates.join(' → ')}`).toMatch(/^IMG .*living-workspace-poster\.webp$/);
  }
});
