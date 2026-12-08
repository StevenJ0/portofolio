import { expect, test, type Page } from '@playwright/test';

// Tab through whole pages: DOM order, a visible focus indicator on every stop, never under the sticky header,
// and focus leaves the page after the last stop (no trap outside the menu and dialogs, which nav/dialog specs cover).
type Stop = { key: string; label: string; order: number; ring: boolean; inView: boolean; covered: boolean } | null;

async function tabStops(page: Page) {
  const stops: NonNullable<Stop>[] = [];
  for (let i = 0; i < 150; i++) {
    await page.keyboard.press('Tab');
    const stop: Stop = await page.evaluate(async () => {
      // Focus scrolling follows scroll-behavior: smooth, so measure once the page has stopped moving.
      for (let still = 0, last = -1, frame = 0; still < 3 && frame < 90; frame++) {
        await new Promise(requestAnimationFrame);
        still = window.scrollY === last ? still + 1 : 0;
        last = window.scrollY;
      }
      const el = document.activeElement as HTMLElement | null;
      // <nextjs-portal> is the Next dev-tools badge, appended after the page and absent from production builds.
      if (!el || el === document.body || el === document.documentElement || el.tagName === 'NEXTJS-PORTAL') return null;
      const all = [...document.querySelectorAll('*')];
      // The ring is on the element, or on the card/entry that wraps a stretched link (outline via :has()).
      let ring = false;
      for (let node: HTMLElement | null = el, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
        const style = getComputedStyle(node);
        if (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2) { ring = true; break; }
      }
      const box = el.getBoundingClientRect();
      // Not obscured (WCAG 2.4.11): the top of the element, a few px in, is the element itself, not the sticky header.
      const hit = document.elementsFromPoint(box.left + Math.min(8, box.width / 2), box.top + Math.min(4, box.height / 2)).find(node => node.tagName !== 'NEXTJS-PORTAL');
      return {
        key: `${el.tagName}:${all.indexOf(el)}`, label: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40), order: all.indexOf(el), ring,
        inView: box.bottom > 0 && box.top < window.innerHeight && box.width > 0 && box.height > 0,
        covered: !hit || !(el.contains(hit) || hit.contains(el)),
      };
    });
    if (!stop) return { stops, left: true };
    if (stops.some(s => s.key === stop.key)) return { stops, left: false };
    stops.push(stop);
  }
  return { stops, left: false };
}

const PAGES = ['/home-fixture/in-progress', '/project-fixture/archive', '/project-fixture/full', '/project-fixture/about-full', '/', '/projects', '/about'];

for (const width of [1440, 390]) test.describe(`keyboard at ${width}px`, () => {
  test.use({ viewport: { width, height: width < 800 ? 844 : 900 } });
  for (const path of PAGES) test(path, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-ready', '');
    expect(await page.locator('[tabindex]:not([tabindex="-1"]):not([tabindex="0"])').count()).toBe(0); // no positive tabindex
    const { stops, left } = await tabStops(page);
    expect(left, 'focus leaves the page after the last stop').toBe(true);
    expect(stops[0].label).toBe('Skip to content');
    expect(stops.length).toBeGreaterThan(5);
    for (let i = 1; i < stops.length; i++) expect(stops[i].order, `${stops[i].label} follows ${stops[i - 1].label}`).toBeGreaterThan(stops[i - 1].order);
    for (const stop of stops) {
      expect(stop.ring, `focus ring on ${stop.label}`).toBe(true);
      expect(stop.inView, `${stop.label} scrolled into view`).toBe(true);
      expect(stop.covered, `${stop.label} not covered by the sticky header`).toBe(false);
    }
  });
});

test('skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/home-fixture/in-progress');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  test('no animation, transition or smooth scroll is left', async ({ page }) => {
    await page.goto('/home-fixture/in-progress');
    await expect(page.locator('html')).toHaveAttribute('data-scroll-ready', '');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
    const moving = await page.evaluate(() => [...document.querySelectorAll('*')].flatMap(el => [null, '::before', '::after'].map(pseudo => {
      const style = getComputedStyle(el, pseudo);
      const timed = (value: string) => value.split(',').some(part => parseFloat(part) > 0);
      return (style.animationName !== 'none' && timed(style.animationDuration)) || timed(style.transitionDuration) ? `${el.tagName}.${el.className}${pseudo ?? ''}` : null;
    })).filter(Boolean));
    expect(moving).toEqual([]);
    expect(await page.locator('.workspace video').evaluateAll(videos => videos.every(video => (video as HTMLVideoElement).paused))).toBe(true);
    // An in-page link lands at once: the section is in place in the same task as the click (fixture nav links point to /).
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-scroll-ready', '');
    const top = await page.evaluate(() => { document.querySelector<HTMLAnchorElement>('.site-nav a[href="/#about"]')!.click(); return document.getElementById('about')!.getBoundingClientRect().top; });
    expect(Math.abs(top - 117)).toBeLessThanOrEqual(1);
  });
});
