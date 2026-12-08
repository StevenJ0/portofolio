import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Automated accessibility (axe, WCAG 2.x A/AA + best practices) on every V5 surface. No rule is disabled.
const PAGES = [
  '/home-fixture/in-progress', '/home-fixture/no-progress', '/home-fixture/no-experience',
  '/projects-fixture', '/projects',
  '/project-fixture/full', '/project-fixture/pending', '/project-fixture/minimal',
  '/project-fixture/about-full', '/project-fixture/about-minimal',
] as const;

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  return violations.map(v => `${v.id} (${v.impact}): ${v.nodes.map(n => n.target.join(' ')).slice(0, 5).join(' | ')}`);
}

for (const width of [1440, 390]) test.describe(`axe at ${width}px`, () => {
  test.use({ viewport: { width, height: 900 } });
  for (const path of PAGES) test(path, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await audit(page)).toEqual([]);
  });
});

test('axe with the mobile menu open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/home-fixture/in-progress');
  await page.getByRole('button', { name: 'menu', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  expect(await audit(page)).toEqual([]);
});

test('axe with an experience dialog open', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/home-fixture/in-progress');
  await page.locator('.experience-trigger').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await audit(page)).toEqual([]);
});
