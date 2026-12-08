import { expect, test, type Page } from '@playwright/test';

// Cold load of /#id (fresh context, no cache): the section must end where its scroll-margin puts it, under the sticky header,
// after the web fonts have swapped in. Before the fix, 390px landed 18px low (#projects) or up to 75px high (#about).
async function landing(page: Page, id: string) {
  await expect(page.locator('html')).toHaveAttribute('data-scroll-ready', '');
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(id => {
    const section = document.getElementById(id)!;
    const heading = section.querySelector('h2')!;
    const header = document.querySelector('.site-header')!.getBoundingClientRect().bottom;
    return {
      top: Math.round(section.getBoundingClientRect().top), margin: Math.round(parseFloat(getComputedStyle(section).scrollMarginTop)),
      atEnd: Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1,
      headingTop: heading.getBoundingClientRect().top, header, viewport: window.innerHeight,
    };
  }, id);
}

for (const width of [390, 1440]) test.describe(`cold /#id landing at ${width}px`, () => {
  test.use({ viewport: { width, height: width < 800 ? 844 : 900 } });
  for (const [path, id] of [['/home-fixture/in-progress', 'projects'], ['/home-fixture/in-progress', 'experience'], ['/home-fixture/in-progress', 'about'], ['/home-fixture/in-progress', 'contact']] as const) {
    test(`${path}#${id}`, async ({ page }) => {
      await page.goto(`${path}#${id}`);
      const first = await landing(page, id);
      if (first.atEnd) expect(first.top).toBeGreaterThanOrEqual(first.margin); // a short last section stops at the page end
      else expect(Math.abs(first.top - first.margin)).toBeLessThanOrEqual(1);
      expect(first.headingTop).toBeGreaterThanOrEqual(first.header);
      expect(first.headingTop).toBeLessThan(first.viewport);
      await page.waitForTimeout(500); // nothing moves it afterwards
      expect((await landing(page, id)).top).toBe(first.top);
    });
  }
});
