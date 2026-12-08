import { expect, test } from '@playwright/test';
import { projects } from '../../src/content/projects';

// Spec per project, from the approved brief (not from the data file): chapter titles, the diagram's flow nodes in order,
// and the branch with the node it hangs on (null = no branch).
const SPEC = {
  'investsense-ai': { titles: ['The problem', 'What it does', 'Architecture', 'A decision under pressure'], flow: ['Client app', 'Node.js API gateway (auth, jobs, controllers)', 'Supabase PostgreSQL and Redis cache'], branch: { on: 1, text: 'Python AI and data-science services (FastAPI)' } },
  'rekan-wicara': { titles: ['The problem', 'What it does', 'Architecture', "What we know and what we don't"], flow: ['Phone app (records video and sound)', 'FastAPI server (FFmpeg, then MediaPipe, Parselmouth, and Wav2Vec2, then threshold rules)', 'Statuses and hint back to the phone'], branch: { on: 1, text: 'Supabase (auth, database, storage)' } },
  'dcf-2026': { titles: ['The problem', 'What it does', 'Architecture', 'What I changed in a year'], flow: ['Participant', 'Registration site (Next.js, Supabase, email)'], branch: { on: 0, text: 'Exam site (Nginx, Moodle, PostgreSQL in Docker, load-tested with k6)' } },
  'ftth-monitoring-dashboard': { titles: ['The problem', 'What it does', 'Architecture', 'Why a bot, not just a website'], flow: ['Web and Telegram users', 'Next.js app (middleware, pages, API routes, Telegram webhook)', 'PostgreSQL via Prisma'], branch: null },
} as const;
const WIDTHS = [1440, 1024, 768, 390];

for (const [slug, spec] of Object.entries(SPEC)) {
  const project = projects.find(p => p.slug === slug)!;

  test(`${slug}: four numbered chapters with the approved titles and text`, async ({ page }) => {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('.chapter-title')).toHaveText([...spec.titles]);
    expect(await page.locator('.chapter-number').evaluateAll(items => items.map(item => item.getAttribute('data-number')))).toEqual(['01', '02', '03', '04']);
    for (const section of project.caseStudy!.sections) if (section.body) await expect(page.locator(`#chapter-${section.id} .chapter-body > p`).first()).toHaveText(section.body);
    await expect(page.locator('.chapter-note, .chapter-code, .chapter-quote, .chapter-evidence')).toHaveCount(0);
    await expect(page.locator('.project-figure')).toHaveCount(project.hero ? 1 : 0); // only InvestSense has an approved image
    await expect(page.locator('#chapter-what-it-does .chapter-list li')).toHaveCount(project.caseStudy!.sections[1].blocks!.flatMap(b => b.kind === 'list' ? b.items : []).length);
  });

  test(`${slug}: one described diagram with the specified nodes and caption`, async ({ page }) => {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('.diagram-box')).toHaveCount(1);
    await expect(page.locator('#chapter-architecture .diagram-box')).toHaveAttribute('role', 'img');
    expect((await page.locator('.diagram-box').getAttribute('aria-label'))!.length).toBeGreaterThan(40);
    await expect(page.locator('.diagram-name')).toHaveText([...spec.flow]);
    if (spec.branch) {
      await expect(page.locator('.diagram-branch')).toHaveCount(1);
      await expect(page.locator('.diagram-node').nth(spec.branch.on).locator('.diagram-branch')).toContainText(spec.branch.text);
    } else await expect(page.locator('.diagram-branch')).toHaveCount(0);
    await expect(page.locator('.chapter-diagram figcaption')).toContainText('Simplified view of the current version.');
  });

  for (const width of WIDTHS) test(`${slug}: no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/projects/${slug}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    const wide = await page.locator('.diagram-box, .chapter-body').evaluateAll(items => items.filter(item => item.scrollWidth > item.clientWidth + 1).length);
    expect(wide).toBe(0);
  });
}

test('"coming soon" is left only on chatbot-kkn-undip', async ({ page }) => {
  for (const project of projects) {
    await page.goto(`/projects/${project.slug}`);
    await expect(page.getByText('Detailed write-up coming soon')).toHaveCount(project.slug === 'chatbot-kkn-undip' ? 1 : 0);
  }
});

test('WalletX repository link points at the core/script branch', async ({ page }) => {
  await page.goto('/projects/walletx');
  const href = 'https://github.com/asyersamuel/walletx-be/tree/core/script';
  await expect(page.locator(`article a[href="${href}"]`)).toHaveCount(1);
  await expect(page.locator('a[href="https://github.com/asyersamuel/walletx-be"]')).toHaveCount(0);
});
