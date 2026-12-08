import { expect, test, type Page } from '@playwright/test';

const SECTIONS = ['projects', 'experience', 'about', 'now'] as const;
const desktopLink = (page: Page, id: string) => page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: new RegExp(`^${id}`) });
const marked = (page: Page) => page.locator('.site-nav-list a[aria-current]');
const headerHeight = (page: Page) => page.locator('.site-header').evaluate(el => el.getBoundingClientRect().height);

test.describe('desktop navigation', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('scroll-spy marks the section in view with aria-current="true"', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/home-preview');
    await expect(page.locator('.site-meta')).toContainText('/home-preview');
    await expect(page.locator('.site-meta')).toContainText(/Rev\. \d{4}\.\d{2}/i);
    await expect(marked(page)).toHaveCount(0); // at the top: plain header, nothing active
    // Instant jumps so the assertions below see the resting state, not a frame mid-scroll.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const id of SECTIONS) {
      await desktopLink(page, id).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await page.waitForTimeout(300);
      await expect(marked(page)).toHaveCount(1);
      await expect(desktopLink(page, id)).toHaveAttribute('aria-current', 'true');
      await expect(desktopLink(page, id)).toHaveCSS('border-bottom-color', 'rgb(194, 59, 34)');
      await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(250, 248, 242)');
    }
    // scroll-margin-top keeps the heading clear of the sticky header (meta strip + bar)
    await page.locator('#experience').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    const offset = await headerHeight(page);
    expect(offset).toBe(39 + 78);
    expect(Math.round((await page.locator('#experience').boundingBox())!.y)).toBe(offset);
    await expect(desktopLink(page, 'experience')).toHaveAttribute('aria-current', 'true');
    // scrolling by hand (no click, hash unchanged) moves the marker too
    await page.locator('#projects').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await expect(desktopLink(page, 'projects')).toHaveAttribute('aria-current', 'true');
    await expect(marked(page)).toHaveCount(1);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.evaluate(() => history.replaceState(null, '', location.pathname)); // no hash: the page end marks the last visible section
    await page.evaluate(() => window.scrollBy({ top: -1, behavior: 'instant' }));
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(desktopLink(page, 'now')).toHaveAttribute('aria-current', 'true');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(marked(page)).toHaveCount(0);
    await expect(page.locator('.site-header')).toHaveCSS('background-color', 'rgb(246, 244, 239)');
    expect(errors).toEqual([]);
  });

  test('sub-pages mark the open page with aria-current="page" and link back to home sections', async ({ page }) => {
    for (const [path, id] of [['/about', 'about'], ['/projects-preview', 'projects']] as const) {
      await page.goto(path);
      await expect(marked(page)).toHaveCount(1);
      await expect(desktopLink(page, id)).toHaveAttribute('aria-current', 'page');
      // the open page's own item links to its page; the others go back to their home sections
      await expect(desktopLink(page, id)).toHaveAttribute('href', `/${id}`);
      for (const other of SECTIONS.filter(section => section !== id)) await expect(desktopLink(page, other)).toHaveAttribute('href', `/#${other}`);
      await expect(page.locator('.editorial-wordmark')).toHaveAttribute('href', '/');
    }
    await desktopLink(page, 'experience').click();
    await expect(page).toHaveURL(/\/#experience$/);
    await expect(desktopLink(page, 'experience')).toHaveAttribute('aria-current', 'true');
    const resume = page.getByRole('link', { name: 'résumé', exact: true });
    await expect(resume).toHaveAttribute('target', '_blank');
    await expect(resume).toHaveAttribute('rel', /noopener/);
  });

  test('smooth scroll is turned off for reduced motion', async ({ page }) => {
    await page.goto('/home-preview');
    await expect(page.locator('html')).toHaveAttribute('data-scroll-ready', '');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  });
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('traps focus, locks scroll, closes on Escape and returns focus', async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto('/'); // same-document jumps (cold /#id loads are covered by hash-landing.spec.ts)
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.site-nav-list')).toBeHidden();
    expect(await headerHeight(page)).toBe(39 + 75);
    const toggle = page.getByRole('button', { name: 'menu', exact: true });
    await toggle.click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link')).toHaveText([/steven\./, /projects/, /experience/, /about/, /now/, /résumé/]);
    await expect(page.locator('body')).toHaveAttribute('data-scroll-locked', /.*/);
    await page.mouse.move(195, 20); // over the meta strip, outside the menu panel
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.screenshot({ path: info.outputPath('menu-open-390.png') });
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      expect(await menu.evaluate(el => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(page.locator('body')).not.toHaveAttribute('data-scroll-locked', /.*/);
    await toggle.click();
    await menu.getByRole('link', { name: /^about/ }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#about$/);
    // lands just under the header, unless the page ends first (then it can only be at or below that line)
    await expect.poll(async () => page.evaluate(() => {
      const top = Math.round(document.getElementById('about')!.getBoundingClientRect().y);
      const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
      return top === 39 + 75 || (atEnd && top > 39 + 75);
    })).toBe(true);
    await expect(page.locator('.site-nav-list a[aria-current="true"]')).toHaveText(/^03 about/);
    await toggle.click();
    await expect(menu.getByRole('link', { name: /^about/ })).toHaveAttribute('aria-current', 'true');
    expect(errors).toEqual([]);
  });
});
