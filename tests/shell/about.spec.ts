import { expect, test, type Page } from '@playwright/test';
import { about } from '../../src/content/about';

const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const width of [320, 390, 768, 1024, 1440, 1920]) test(`about page at ${width}px`, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width, height: 900 });
  const response = await page.goto('/about');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About me.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('.site-nav-list a[aria-current="page"]')).toHaveText(about.status === 'draft' ? '03 aboutdraft' : '03 about');
  await expect(page.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  await expect(page.locator('.about-section h2')).toHaveCount(about.sections.length);
  await expect(page.locator('.about-draft')).toHaveCount(about.status === 'draft' ? 1 : 0); // dev-only marker; production HTML is audited in content-audit.spec.ts
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  if (width === 1440) {
    expect((await page.locator('.about-head').boundingBox())?.width).toBe(1248);
    expect((await page.locator('.about-body').boundingBox())?.width).toBe(1248);
    await expect(page.locator('.about-head h1')).toHaveCSS('font-size', '132px'); // V5 title (Figma 151:114)
    await expect(page.locator('.about-lead')).toHaveCSS('font-size', '30px');
    expect(await page.locator('.about-lead').evaluate(e => parseFloat(getComputedStyle(e).lineHeight))).toBeCloseTo(40, 0);
  }
  expect(errors).toEqual([]);
});

test('home links to the about page and back', async ({ page }) => {
  await page.goto('/home-preview');
  await page.getByRole('link', { name: 'More about me' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/$/);
});

const WIDTHS = [1440, 768, 390] as const;
for (const width of WIDTHS) for (const scenario of ['about-full', 'about-minimal'] as const) test(`${scenario} at ${width}px`, async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/project-fixture/${scenario}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About me.');
  const rail = page.locator('.about-rail');
  const chapters = (await page.locator('.about-chapters').boundingBox())!;
  if (scenario === 'about-full') {
    await expect(rail.locator('dt')).toHaveText(['Base', 'Study', 'Focus', 'Exploring', 'Elsewhere']);
    await expect(page.locator('.about-draft')).toHaveText(/draft copy/i); // dev fixtures only
    await expect(page.locator('.about-section h2')).toHaveCount(4);
    expect(await page.locator('.about-number').evaluateAll(items => items.map(item => item.getAttribute('data-number')))).toEqual(['01', '02', '03', '04']);
    await expect(page.locator('.about-number').first()).toHaveText(''); // decorative: CSS content only
    await expect(page.getByRole('link', { name: 'See what I’m building' })).toHaveAttribute('href', '/projects');
    const r = (await rail.boundingBox())!;
    if (width >= 1024) expect(chapters.x).toBeGreaterThan(r.x + r.width); // rail beside the chapters
    else expect(chapters.y).toBeGreaterThanOrEqual(r.y + r.height); // below 1024: one column
    if (width === 390) expect((await page.locator('.about-section').first().locator('.about-copy').boundingBox())!.x).toBeLessThan(40);
  } else {
    // parts without data are not rendered, and leave no empty space
    await expect(page.locator('.about-rail, .about-lead, .about-location, .about-closing, .about-draft')).toHaveCount(0);
    const head = (await page.locator('.about-head').boundingBox())!;
    const body = (await page.locator('.about-body').boundingBox())!;
    expect(body.y - (head.y + head.height)).toBeLessThan(1);
    expect(chapters.width).toBeCloseTo(body.width, 0); // no rail: chapters take the full width
  }
  expect(await noOverflow(page)).toBe(true);
  await page.screenshot({ path: info.outputPath(`${scenario}-${width}.png`), fullPage: true });
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1024]) test(`about fixtures have no horizontal overflow at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  for (const path of ['/about', '/project-fixture/about-full', '/project-fixture/about-minimal']) {
    await page.goto(path);
    expect(await noOverflow(page), path).toBe(true);
  }
});

test('about stays noindex; the real page shows only what CONTENT.md states: rail, leadership, skills, no draft tag', async ({ page, request }) => {
  await page.goto('/about');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('.about-draft')).toHaveCount(0);
  await expect(page.locator('.about-rail dt')).toHaveText(['Base', 'Study', 'Focus', 'Exploring', 'Languages']);
  await expect(page.locator('.about-rail dd').nth(1)).toHaveText('Informatics, Diponegoro University · GPA 3.70');
  await expect(page.locator('.about-location')).toHaveText('Based in Semarang, Indonesia.');
  await expect(page.locator('.about-section h2')).toHaveText(['Leadership', 'Skills']);
  await expect(page.locator('.about-facts dt')).toHaveText(['Tools', 'Technical', 'Soft skills']);
  await expect(page.locator('.about-facts dd').nth(1)).toContainText(/Python \(FastAPI\).*Gemini API.*Telegram Bot API/);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/about');
});
