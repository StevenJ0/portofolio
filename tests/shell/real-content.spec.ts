import { expect, test } from '@playwright/test';
import { projects } from '../../src/content/projects';

// The production registry (CONTENT.md): six published projects, each with a detail page that needs no article.
const published = projects.filter(p => p.status === 'published');

test('/projects lists every published project, single column, text first', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('heading', { level: 1, name: 'Projects.' })).toBeVisible();
  await expect(page.locator('.project-entry h3 a')).toHaveText(published.map(p => p.title));
  await expect(page.locator('.project-entry img')).toHaveCount(0);
  await expect(page.getByText('No projects have been published yet.')).toHaveCount(0);
});

for (const project of published) test(`detail ${project.slug}: renders from data, with its links and no placeholder text`, async ({ page }) => {
  const response = await page.goto(`/projects/${project.slug}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  expect(description!.length).toBeLessThanOrEqual(161);
  expect(project.summary!.startsWith(description!.replace(/…$/, ''))).toBe(true);
  if (project.caseStudy) {
    await expect(page.locator('.chapter')).toHaveCount(project.caseStudy.sections.length);
  } else if (project.highlights?.length) {
    await expect(page.getByRole('heading', { name: 'What I built' })).toBeVisible();
    await expect(page.locator('.chapter-list li')).toHaveCount(project.highlights.length);
  } else await expect(page.locator('.chapter-list')).toHaveCount(0);
  for (const url of [project.repository, project.live, ...(project.links ?? []).map(l => l.url)].filter((u): u is string => Boolean(u))) await expect(page.locator(`a[href="${url}"]`).first()).toBeVisible();
  if (project.stage === 'in-progress') expect(project.repository).toBeUndefined();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('the Telkom and DBS dialogs show the approved narrative only', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Telkom Regional 4/ }).click();
  const dialog = page.getByRole('dialog', { name: /Telkom Regional 4/ });
  await expect(dialog.locator('.dialog-row > p:first-child')).toHaveText(['The problem', 'My solution', 'What I learned']);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /DBS Foundation Coding Camp/ }).click();
  const training = page.getByRole('dialog', { name: /DBS Foundation Coding Camp/ });
  await expect(training).toContainText('1 of 3,000 participants from 67,000+ national applicants');
  await expect(training).not.toContainText('%');
});

test('home Selected work shows the four lead projects; the archive lists all six', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#projects .work-title')).toHaveText(['WalletX', 'InvestSense AI', 'Rekan Wicara', 'Diponegoro Chemistry Fair (DCF) 2026']);
  await expect(page.locator('.hero-description')).toHaveText(/^Informatics student at Diponegoro University .* backend development\.$/);
  await expect(page.locator('.home-context')).toContainText('Previously at Telkom Regional 4');
});

test('home About statement is the listening line; roles sit in a small line below, in at most two lines', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const statement = page.locator('.about-statement');
  await expect(statement).toHaveText('I learned to listen before building.');
  await expect(page.locator('.about-role')).toHaveText('Chairman of Informatics Care in 2024 and KKN Team Leader in 2026.');
  const { height, lineHeight } = await statement.evaluate(el => ({ height: el.clientHeight - parseFloat(getComputedStyle(el).paddingBottom), lineHeight: parseFloat(getComputedStyle(el).lineHeight) }));
  expect(height / lineHeight).toBeLessThanOrEqual(2.05);
});

test('InvestSense detail has its landing-page figure, eager, with dimensions and caption', async ({ page }) => {
  await page.goto('/projects/investsense-ai');
  const img = page.locator('.project-figure img');
  await expect(img).toHaveAttribute('alt', "InvestSense AI landing page with the headline 'Empowering rationality in market turbulence'");
  await expect(img).toHaveAttribute('width', '1915');
  await expect(img).toHaveAttribute('height', '908');
  await expect(img).not.toHaveAttribute('loading', 'lazy');
  await expect(page.locator('.project-figure figcaption')).toContainText('Landing page of InvestSense AI.');
  expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});
