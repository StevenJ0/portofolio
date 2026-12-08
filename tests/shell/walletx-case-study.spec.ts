import { expect, test } from '@playwright/test';
import { projects } from '../../src/content/projects';

const walletx = projects.find(p => p.slug === 'walletx')!;
const notes = ['Receipt upload accepts JPEG, PNG, GIF, or WebP, up to 10 MiB.', 'Embeddings use 768 dimensions with cosine similarity.', 'The race test holds a lock on the category while a create runs concurrently.'];

test('WalletX renders four numbered chapters with the approved titles and text', async ({ page }) => {
  await page.goto('/projects/walletx');
  await expect(page.locator('.chapter-title')).toHaveText(['The problem', 'What it does', 'Architecture', 'Why test-first']);
  expect(await page.locator('.chapter-number').evaluateAll(items => items.map(item => item.getAttribute('data-number')))).toEqual(['01', '02', '03', '04']);
  for (const section of walletx.caseStudy!.sections) await expect(page.locator(`#chapter-${section.id} .chapter-body > p`).first()).toHaveText(section.body!);
  await expect(page.locator('#chapter-what-it-does .chapter-list li')).toHaveCount(4);
  await expect(page.locator('.chapter-code, .chapter-quote, .chapter-evidence, .project-figure')).toHaveCount(0); // nothing approved for these
});

test('WalletX diagram: described, three flow nodes and the attached Gemini node', async ({ page }) => {
  await page.goto('/projects/walletx');
  const box = page.locator('.diagram-box');
  await expect(box).toHaveAttribute('role', 'img');
  await expect(box).toHaveAttribute('aria-label', /Receipt photo and chat requests.*Go API.*PostgreSQL with pgvector.*Gemini/);
  await expect(page.locator('.diagram-node .diagram-name')).toHaveText(['Receipt photo and chat requests', 'Go API (handler -> service -> repository)', 'PostgreSQL + pgvector']);
  await expect(page.locator('.diagram-branch')).toContainText('Gemini (extraction, embeddings, chat)');
  await expect(page.locator('.chapter-diagram figcaption')).toContainText('Simplified view of the current version.');
});

for (const width of [1440, 1024, 768, 390]) test(`WalletX margin notes at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/projects/walletx');
  await expect(page.locator('.chapter-note p:not(.chapter-note-label)')).toHaveText(notes);
  const chapter = page.locator('#chapter-what-it-does');
  const body = (await chapter.locator('.chapter-body').boundingBox())!;
  const note = (await chapter.locator('.chapter-notes').boundingBox())!;
  if (width >= 1024) expect(note.x).toBeGreaterThan(body.x + body.width - 1); // notes beside the body
  else expect(note.y).toBeGreaterThanOrEqual(body.y + body.height - 1); // below: one column
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
