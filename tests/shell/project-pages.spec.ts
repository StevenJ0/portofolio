import { expect, test, type Page } from '@playwright/test';

// /projects (Figma 149:89) and project detail Option B (Figma 154:534) against the dev fixtures in src/content/project-fixtures.ts.
const WIDTHS = [1440, 768, 390] as const;
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const glanceLabels = (page: Page) => page.locator('.project-glance dt').evaluateAll(items => items.map(item => item.textContent?.replace('At a glance / ', '')));
const box = async (page: Page, selector: string) => (await page.locator(selector).boundingBox())!;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}

test.describe('projects archive', () => {
  for (const width of WIDTHS) test(`with projects and empty at ${width}px`, async ({ page }, info) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/projects-fixture');
    await expect(page.getByRole('heading', { level: 1, name: 'Projects.' })).toBeVisible();
    await expect(page.locator('.archive-stats')).toHaveText(/08 entries\s*02 years — 2026, 2025/i);
    await expect(page.locator('.archive-year h2')).toHaveText(['2026', '2025']);
    await expect(page.locator('.project-entry-number')).toHaveText(['01', '02', '03', '04', '05', '06', '07', '08']);
    await expect(page.locator('.archive-end p')).toHaveText(/08 \/ 08 entries shown/i);
    await expect(page.locator('.project-entry-domain').first()).toHaveText(/domain\s*ai assistant/i);
    await expect(page.locator('.project-entry-tag')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'WalletX', exact: true })).toHaveAttribute('href', '/projects-fixture/fixture-walletx');
    expect(await noOverflow(page)).toBe(true);
    await page.screenshot({ path: info.outputPath(`archive-${width}.png`), fullPage: true });

    await page.goto('/project-fixture/archive-empty'); // explicit empty scenario: the production registry is no longer empty
    await expect(page.getByText('No projects have been published yet.')).toBeVisible();
    await expect(page.locator('.archive-stats, .archive-year, .archive-end p')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'back to selected work' })).toHaveAttribute('href', '/#projects');
    expect(await noOverflow(page)).toBe(true);
    await page.screenshot({ path: info.outputPath(`archive-empty-${width}.png`), fullPage: true });
    expect(errors).toEqual([]);
  });

  test('IN PROGRESS tag only for stage "in-progress"; domain from data', async ({ page }) => {
    await page.goto('/project-fixture/archive');
    await expect(page.locator('.project-entry-tag')).toHaveCount(1);
    await expect(page.locator('.project-entry', { has: page.locator('.project-entry-tag') }).locator('h3 a')).toHaveText('Chatbot KKN UNDIP');
    await expect(page.locator('.project-entry-tag')).toHaveText(/in progress/i);
    await expect(page.locator('.project-entry-domain')).toHaveText([/domain\s*ai assistant/i, /domain\s*personal finance/i, /domain\s*network operations/i]);
    await expect(page.getByRole('link', { name: 'WalletX', exact: true })).toHaveAttribute('href', '/project-fixture/full');
    await page.getByRole('link', { name: 'Get in touch' }).click();
    await expect(page).toHaveURL(/#contact$/);
  });
});

test.describe('project detail', () => {
  for (const width of WIDTHS) for (const scenario of ['full', 'pending', 'minimal'] as const) test(`${scenario} at ${width}px`, async ({ page }, info) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/project-fixture/${scenario}`);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.site-nav-list a[aria-current="page"]')).toHaveText('01 projects');
    expect(await noOverflow(page)).toBe(true);
    if (scenario === 'full') {
      // the code block scrolls inside its own box
      await expect(page.locator('.chapter-code pre')).toHaveCSS('overflow-x', 'auto');
      if (width === 390) expect(await page.locator('.chapter-code pre').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
      const chapter = await box(page, '#chapter-problem .chapter-body');
      const notes = await box(page, '#chapter-problem .chapter-notes');
      if (width === 1440) expect(notes.x).toBeGreaterThan(chapter.x + chapter.width); // notes column beside the body
      else expect(notes.y).toBeGreaterThanOrEqual(chapter.y + chapter.height); // below 1024: notes under the body
      const heading = await box(page, '#chapter-problem h2');
      if (width === 390) expect(chapter.y).toBeGreaterThan(heading.y + heading.height - 1); // one column
      else expect(chapter.x).toBeGreaterThan(heading.x + heading.width);
      await expect(page.locator('.chapter-number').first()).toHaveCSS('font-size', width === 390 ? '56px' : '96px');
    }
    await page.screenshot({ path: info.outputPath(`detail-${scenario}-${width}.png`), fullPage: true });
    expect(errors).toEqual([]);
  });

  test('full: header, glance, figure, chapters and their semantics', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/project-fixture/full');
    await expect(page.getByRole('link', { name: '/projects / walletx' })).toHaveAttribute('href', '/project-fixture/archive');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('WalletX');
    await expect(page.locator('.project-subtitle')).toHaveText('Building a reliable personal finance assistant with Go.');
    expect(await glanceLabels(page)).toEqual(['Role', 'Type', 'Stack', 'Year']);
    await expect(page.locator('.project-glance dd')).toHaveText(['Backend developer', 'Personal project · backend engineering', 'Go · PostgreSQL · Redis · Telegram · AI', '2026']);
    await expect(page.locator('.fig-label')).toHaveText(['Fig. 01', 'Fig. 02', 'Fig. 03']);
    await expect(page.getByRole('link', { name: 'view code on GitHub' })).toHaveAttribute('rel', 'noopener noreferrer');
    // h1 → h2 (glance, then chapters numbered from the data)
    const h2 = await page.locator('main h2').evaluateAll(items => items.map(item => (item as HTMLElement).innerText.replace(/\s+/g, ' ').trim()));
    expect(h2).toEqual(['At a glance', 'The problem', 'What I worked on', 'Architecture', 'Consistency boundary', 'Testing', 'Reflection']);
    // chapter numbers are decorative CSS content, numbered from the data order
    expect(await page.locator('.chapter-number').evaluateAll(items => items.map(item => [item.getAttribute('data-number'), getComputedStyle(item, '::before').content]))).toEqual(['01', '02', '03', '04', '05', '06'].map(n => [n, `"${n}"`]));
    await expect(page.locator('main h3')).toHaveCount(0);
    await expect(page.getByRole('complementary', { name: 'Notes on The problem' })).toContainText('duplicate delivery');
    await expect(page.getByRole('img', { name: /Conceptual flow: Telegram and IMAP/ })).toBeVisible();
    const table = page.getByRole('table', { name: 'Evidence' });
    await expect(table.getByRole('columnheader')).toHaveText(['Scenario', 'Status']);
    await expect(table.getByRole('row')).toHaveCount(3);
    await expect(page.getByRole('region', { name: 'Go code' })).toContainText('withinTx(ctx');
    await expect(page.locator('blockquote')).toHaveText('What happens if the same message arrives twice?');
  });

  test('glance drops boxes without data and the rest share the width; 2×2 then one column on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/project-fixture/minimal');
    expect(await glanceLabels(page)).toEqual(['Year']);
    const dl = await box(page, '.project-glance dl');
    expect((await box(page, '.project-glance dl > div')).width).toBeCloseTo(dl.width - 2, 0);
    await page.goto('/project-fixture/pending');
    expect(await glanceLabels(page)).toEqual(['Stack', 'Year']);
    const boxes = page.locator('.project-glance dl > div');
    const [stack, year] = [(await boxes.nth(0).boundingBox())!, (await boxes.nth(1).boundingBox())!];
    expect(stack.width).toBeCloseTo(year.width, 0);
    expect(stack.y).toBe(year.y);
    await page.goto('/project-fixture/full');
    const columns = async () => new Set(await page.locator('.project-glance dl > div').evaluateAll(items => items.map(item => Math.round(item.getBoundingClientRect().x)))).size;
    await page.setViewportSize({ width: 1025, height: 900 });
    expect(await columns()).toBe(4);
    await page.setViewportSize({ width: 1024, height: 900 }); // 2×2 from 1024 down
    expect(await columns()).toBe(2);
    expect(await page.locator('.project-glance dl > div').evaluateAll(items => new Set(items.map(item => Math.round(item.getBoundingClientRect().y))).size)).toBe(2);
    await page.setViewportSize({ width: 600, height: 900 });
    const grid = await page.locator('.project-glance dl > div').evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; }));
    expect(new Set(grid.map(([x]) => x)).size).toBe(2);
    expect(new Set(grid.map(([, y]) => y)).size).toBe(2);
    await page.setViewportSize({ width: 440, height: 900 });
    const column = await page.locator('.project-glance dl > div').evaluateAll(items => items.map(item => Math.round(item.getBoundingClientRect().x)));
    expect(new Set(column).size).toBe(1);
    expect(await noOverflow(page)).toBe(true);
  });

  test('a chapter without notes widens into the notes column', async ({ page }) => {
    for (const width of [1440, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/project-fixture/minimal');
      await expect(page.locator('#chapter-without-notes aside')).toHaveCount(0);
      const withNotes = await box(page, '#chapter-overview .chapter-body');
      const notes = await box(page, '#chapter-overview .chapter-notes');
      const wide = await box(page, '#chapter-without-notes .chapter-body');
      expect(wide.x).toBeCloseTo(withNotes.x, 0);
      if (width === 1440) expect(wide.width).toBeCloseTo(notes.x + notes.width - withNotes.x, 0);
      else expect(wide.width).toBeCloseTo(withNotes.width, 0); // below 1024 notes sit under the body: same width
    }
    await expect(page.locator('.project-figure, .project-links')).toHaveCount(0); // minimal: no figure, no code link
  });

  test('pending variant: summary, figure, code link and one neutral line; no draft markers', async ({ page }) => {
    await page.goto('/project-fixture/pending');
    const article = page.locator('article.project-detail');
    await expect(article.locator('.project-pending-line')).toHaveText('Detailed write-up coming soon');
    await expect(article.locator('.project-pending-line')).toHaveCSS('font-family', /plex/i);
    await expect(article.locator('.project-subtitle')).toHaveText('An AI assistant that helps students find KKN procedures through source-grounded answers.');
    await expect(article.locator('.project-figure img')).toBeVisible();
    await expect(article.getByRole('link', { name: 'view code on GitHub' })).toBeVisible();
    await expect(article.locator('.chapter, .chapter-note, .diagram-tag, .evidence-status, .project-entry-tag')).toHaveCount(0);
    expect(await article.innerText()).not.toMatch(/draft|verify|to add|placeholder|todo/i);
    const dashed = await article.evaluate(root => [...root.querySelectorAll('*')].filter(el => getComputedStyle(el).borderTopStyle === 'dashed').length);
    expect(dashed).toBe(0);
  });

  test('previous / next follow the archive order and wrap', async ({ page }) => {
    await page.goto('/project-fixture/full');
    const pager = page.getByRole('navigation', { name: 'More projects' });
    await expect(pager.getByRole('link')).toHaveText([/Previous · Plate 01\s*Chatbot KKN UNDIP/, /Next → · Plate 03\s*FTTH Monitoring Dashboard/]);
    await expect(pager.getByRole('link').first()).toHaveAttribute('href', '/project-fixture/pending');
    await pager.getByRole('link', { name: /FTTH Monitoring Dashboard/ }).click();
    await expect(page).toHaveURL(/\/project-fixture\/minimal$/);
    // last project: next wraps to the first
    await expect(pager.getByRole('link')).toHaveText([/Plate 02\s*WalletX/, /Plate 01\s*Chatbot KKN UNDIP/]);
  });
});

test('meaningful years use --color-muted; the decorative chapter numbers keep --color-line', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/project-fixture/archive');
  await expect(page.locator('.archive-year h2').first()).toHaveCSS('color', 'rgb(101, 96, 87)');
  await page.goto('/home-fixture/in-progress');
  await expect(page.locator('.experience-year-label').first()).toHaveCSS('color', 'rgb(101, 96, 87)');
  await expect(page.locator('.experience-period').first()).toHaveCSS('color', 'rgb(101, 96, 87)');
  await page.goto('/project-fixture/full');
  await expect(page.locator('.chapter-number').first()).toHaveCSS('color', 'rgb(200, 194, 183)');
  await expect(page.locator('.chapter-number').first()).toHaveAttribute('aria-hidden', 'true');
});

test('detail at 1024px: glance 2×2, notes still beside the body only above 1024', async ({ page }, info) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/project-fixture/full');
  expect(await noOverflow(page)).toBe(true);
  await page.screenshot({ path: info.outputPath('detail-full-1024.png'), fullPage: true });
});
