import { expect, test, type Page } from '@playwright/test';

const SCENARIOS = ['in-progress', 'no-progress', 'no-experience'] as const;
const lead = (page: Page) => page.locator('.work-lead');
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const hideDevIndicator = (page: Page) => page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });

test.describe('Selected work (Option B)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('IN PROGRESS tag shows only for stage "in-progress"', async ({ page }) => {
    await page.goto('/home-fixture/in-progress');
    await expect(lead(page).locator('.work-tag')).toHaveText('In progress');
    await expect(page.locator('.work-tag')).toHaveCount(1);
    await expect(lead(page).locator('.work-title')).toHaveText('Chatbot KKN UNDIP');
    await expect(lead(page).locator('.work-meta p')).toHaveText('Featured · Plate 01 · AI assistant');
    await expect(page.locator('.section-aside').first()).toHaveText('Now shipping + archive');
    await expect(page.locator('.work-row .work-title')).toHaveText(['WalletX', 'FTTH Monitoring Dashboard', 'InvestSense AI']);
    await expect(page.locator('.work-row .work-meta p').first()).toHaveText('Plate 02 · personal finance');
  });

  test('without an in-progress project there is no tag and no empty slot (frame 143:89)', async ({ page }) => {
    await page.goto('/home-fixture/no-progress');
    await expect(page.locator('.work-tag')).toHaveCount(0);
    await expect(page.getByText('In progress')).toHaveCount(0);
    await expect(lead(page).locator('.work-title')).toHaveText('WalletX'); // the editor flag decides, not array order
    await expect(lead(page).locator('.work-meta p')).toHaveText('Featured · Plate 02 · personal finance');
    await expect(lead(page).locator('.work-meta > *')).toHaveCount(1);
    await expect(page.locator('.work-row .work-title')).toHaveText(['Chatbot KKN UNDIP', 'FTTH Monitoring Dashboard', 'InvestSense AI']);
    await expect(page.locator('.section-aside').first()).toHaveText('Featured + archive');
    // the lead header sits at the card's padding edge: nothing reserves room for a tag
    const box = (await lead(page).boundingBox())!;
    const meta = (await lead(page).locator('.work-meta').boundingBox())!;
    expect(Math.round(meta.y - box.y)).toBe(36);
    expect(Math.round(meta.height)).toBe(16);
  });

  test('every card links to its detail page', async ({ page }) => {
    await page.goto('/home-fixture/no-progress');
    for (const [name, slug] of [['WalletX', 'fixture-walletx'], ['Chatbot KKN UNDIP', 'fixture-chatbot-kkn-undip'], ['InvestSense AI', 'fixture-investsense-ai']]) {
      await expect(page.getByRole('link', { name })).toHaveAttribute('href', `/projects-fixture/${slug}`);
    }
    const card = page.locator('.work-row').first();
    const link = card.getByRole('link');
    expect(await link.evaluate(el => getComputedStyle(el, '::after').position)).toBe('absolute'); // the whole card is the hit area
    await card.click({ position: { x: 30, y: 200 } });
    await expect(page).toHaveURL(/\/projects-fixture\/fixture-chatbot-kkn-undip$/);
  });
});

test.describe('Experience (Option C)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('is grouped by year taken from the data, most recent first', async ({ page }) => {
    await page.goto('/home-fixture/in-progress');
    await expect(page.locator('.experience-year-label')).toHaveText(['2026']);
    await expect(page.locator('.experience-trigger strong')).toHaveText(['DBS Foundation Coding Camp', 'Telkom Regional 4']);
    await expect(page.locator('.experience-badge')).toHaveText(['Training', 'Internship']);
    await expect(page.locator('#experience .section-flag')).toHaveCount(0); // published: no draft flag (About and Now are flagged drafts in development)
  });

  test('empty experience: section and nav item stay flagged in development', async ({ page }) => {
    await page.goto('/home-fixture/no-experience');
    await expect(page.locator('#experience .section-flag')).toHaveText('empty');
    await expect(page.locator('.experience-trigger')).toHaveCount(0);
    await expect(page.locator('.site-nav-list a', { hasText: 'experience' }).locator('.site-nav-flag')).toHaveText('empty');
  });

  test('real data: both entries are published, so Experience carries no draft flag', async ({ page }) => {
    await page.goto('/home-preview');
    await expect(page.locator('.experience-trigger strong')).toHaveText(['DBS Foundation Coding Camp', 'Telkom Regional 4']);
    await expect(page.locator('#experience .section-flag')).toHaveCount(0);
    await expect(page.locator('.site-nav-list a', { hasText: 'experience' }).locator('.site-nav-flag')).toHaveCount(0);
  });

  test('empty scenario: no projects and no experience show their empty states', async ({ page }) => {
    await page.goto('/home-fixture/empty');
    await expect(page.locator('#projects')).toContainText('No projects have been published yet.');
    await expect(page.locator('#experience .section-flag')).toHaveText('empty');
  });
});

test.describe('nav moves focus to the section heading', () => {
  test('desktop: heading is focused, no double scroll, URL hash set', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/'); // the nav links point at '/#id', so they are same-document jumps only on '/'
    for (const id of ['about', 'now', 'projects']) {
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: new RegExp(`^${id}`) }).click(); // dev flags draft sections ("about draft")
      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(page.locator(`#${id} h2`)).toBeFocused();
      await expect(page.locator(`#${id} h2`)).toHaveAttribute('tabindex', '-1');
      const settled = await page.evaluate(() => window.scrollY);
      await page.waitForTimeout(250);
      expect(await page.evaluate(() => window.scrollY)).toBe(settled); // focusing did not scroll again
    }
  });

  test('keyboard activation focuses the heading', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: /^about/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#about h2')).toBeFocused();
    await expect(page.locator('#about h2')).toHaveCSS('outline-style', 'solid'); // visible focus after keyboard use
  });

  test('mobile menu: focus lands on the heading, not back on the menu button', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'menu', exact: true }).click();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: /^now/ }).click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
    await expect(page.locator('#now h2')).toBeFocused();
    await expect(page.getByRole('button', { name: 'menu', exact: true })).not.toBeFocused();
  });
});

for (const width of [1440, 768, 390]) for (const scenario of SCENARIOS) {
  test(`home ${scenario} at ${width}px: no horizontal overflow, evidence screenshot`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/home-fixture/${scenario}`);
    await hideDevIndicator(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Steven Jonathan');
    expect(await noOverflow(page)).toBe(true);
    // measured page width, not just the scroll check: every section stays inside the viewport
    for (const selector of ['.home-hero-grid', '.work-board', '.about-grid', '.editorial-contact']) {
      const box = await page.locator(selector).first().boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 0.5);
    }
    await page.screenshot({ path: info.outputPath(`home-${scenario}-${width}.png`), fullPage: true });
    expect(errors).toEqual([]);
  });
}

// Regression (Phase 5 screenshots): at 768px the title column collapsed and ran into the period; at 320px the period and
// "open the story" split mid-phrase. Title, period and link never overlap and the link stays on one line.
for (const width of [320, 360, 390, 768, 900, 1023, 1024, 1440]) test(`experience entries keep their columns apart at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/home-fixture/in-progress');
  await page.evaluate(() => document.fonts.ready);
  const rows = await page.locator('.experience-trigger').evaluateAll(triggers => triggers.map(trigger => {
    const box = (selector: string) => trigger.querySelector(selector)!.getBoundingClientRect();
    const [title, period, open] = [box('.experience-main strong'), box('.experience-period'), box('.experience-open')];
    const apart = (a: DOMRect, b: DOMRect) => a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5;
    const lineHeight = parseFloat(getComputedStyle(trigger.querySelector('.experience-open')!).lineHeight);
    return { titleWidth: title.width, apart: apart(title, period) && apart(title, open) && apart(period, open), openLines: Math.round(open.height / lineHeight) };
  }));
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    expect(row.apart).toBe(true);
    expect(row.openLines).toBe(1);
    expect(row.titleWidth).toBeGreaterThan(200);
  }
});
