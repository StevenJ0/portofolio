import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`shell layout and navigation at ${width}px`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/shell-preview');
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    if (width === 390 || width === 1440) {
      const bounds = await page.locator('.editorial-header-inner').boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeCloseTo(width === 390 ? 24 : 96, 0);
      expect(bounds!.width).toBeCloseTo(width === 390 ? 342 : 1248, 0);
    }
    expect(await page.evaluate(() => getComputedStyle(document.documentElement, '::-webkit-scrollbar-thumb').backgroundImage)).toBe('none');
    await expect(page.getByRole('link', { name: 'Work', exact: true })).toHaveAttribute('href', '/#projects');
    await expect(page.getByRole('link', { name: 'Experience', exact: true })).toHaveAttribute('href', '/#experience');
    await expect(page.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('href', '/#about');
    await expect(page.getByRole('link', { name: 'Now', exact: true })).toHaveAttribute('href', '/#now');
    await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /^mailto:/);
    await expect(page.getByRole('link', { name: 'View résumé' })).toHaveAttribute('href', '/files/cv.pdf');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    const families = await page.evaluate(async () => {
      await document.fonts.ready;
      return ['.editorial-wordmark', '.editorial-font-editorial', '.editorial-font-code'].map(selector => {
        const element = document.querySelector(selector);
        return element ? getComputedStyle(element).fontFamily : '';
      });
    });
    expect(families[0]).toContain('manrope');
    expect(families[1]).toContain('instrument');
    expect(families[2]).toContain('plex');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
    await page.getByRole('link', { name: 'Back to top' }).click();
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
    if (width === 390 || width === 1440) {
      await page.getByRole('banner').screenshot({ path: info.outputPath(`header-${width}.png`) });
      await page.locator('.editorial-contact').evaluate(element => element.scrollIntoView());
      await page.locator('.editorial-contact').screenshot({ path: info.outputPath(`contact-${width}.png`) });
      await page.getByRole('contentinfo').screenshot({ path: info.outputPath(`footer-${width}.png`) });
    }
    expect(errors).toEqual([]);
  });
}
