import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { expect, test } from '@playwright/test';
import { about } from '../../src/content/about';
import { figmaFixtures } from '../../src/content/figma-fixtures';
import { homeScenarios } from '../../src/content/home-fixtures';
import { phase3Fixtures } from '../../src/content/phase3-fixtures';
import { aboutScenarios, projectFixtures, projectScenarios } from '../../src/content/project-fixtures';
import { experiences } from '../../src/content/experiences';
import { profile } from '../../src/content/profile';
import { projects } from '../../src/content/projects';

// Production HTML of every public route carries no editorial markers, no dashed draft flags and no fixture copy,
// and every development-only route is a 404.
test.skip(({ isMobile }) => isMobile, 'HTML is the same for both projects');

const MARKERS = [/\bdrafts?\b/i, /\bverify\b/i, /\bto add\b/i, /\bsamples?\b/i, /\blorem\b/i, /\btodo\b/i, /\bsynthetic\b/i, /\bfixtures?\b/i, /\bplaceholder\b/i, /section-flag|about-draft|\bdashed\b/i];

// Editorial notes (bracketed, Indonesian) and phone numbers must not reach the visible text of any public page.
const VISIBLE_MARKERS = [/\[[A-Za-z][^\]]*\]/, /\b(VERIFY|ISI|BUKAN DARI CV|dari PDF|Catatan|sesuai CV|terkonfirmasi)\b/, /(?:\+62|\b08)[\s-]?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}/];
const visibleText = (html: string) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}
// Fixture copy that is not also real published content (fixtures share titles and organisations with the real data).
const real = new Set([...strings(about), ...strings(profile), ...strings(projects), ...strings(experiences)]);
const fixtureText = [...new Set(strings([figmaFixtures, phase3Fixtures, projectFixtures, Object.values(homeScenarios).map(s => s.projects), aboutScenarios]))]
  .filter(text => text.length >= 16 && text.includes(' ') && ![...real].some(known => known.includes(text)) && !text.startsWith('/'));

/** Development-only pages: every page.tsx that 404s outside development, with dynamic segments filled from the fixtures. */
function devRoutes() {
  const app = join(process.cwd(), 'src', 'app');
  const params: Record<string, string[]> = {
    'home-fixture/[scenario]': Object.keys(homeScenarios),
    'project-fixture/[scenario]': [...Object.keys(projectScenarios), ...Object.keys(aboutScenarios), 'archive', 'archive-empty'],
    'projects-fixture/[slug]': figmaFixtures.map(p => p.slug),
    'projects-preview/[slug]': phase3Fixtures.map(p => p.slug),
  };
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name === 'page.tsx' ? [join(dir, entry.name)] : []);
  return walk(app).filter(file => readFileSync(file, 'utf8').includes("NODE_ENV !== 'development'")).flatMap(file => {
    const route = relative(app, file).split(sep).slice(0, -1).join('/');
    if (!route.includes('[')) return [`/${route}`];
    expect(params[route], `known params for ${route}`).toBeDefined();
    return params[route].map(value => `/${route.replace(/\[[^\]]+\]/, value)}`);
  });
}

test('public routes carry no draft markers or fixture text', async ({ request }) => {
  expect(fixtureText.length).toBeGreaterThan(20);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  const routes = [...new Set(['/', '/projects', ...(about.status === 'published' ? ['/about'] : []), ...listed])]; // a draft About is a 404 (all-draft.spec.ts)
  for (const route of routes) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    const html = await response.text();
    for (const marker of VISIBLE_MARKERS) expect(visibleText(html).match(marker)?.[0], `${route} shows ${marker}`).toBeUndefined();
    for (const marker of MARKERS) expect(html.match(marker)?.[0], `${route} contains ${marker}`).toBeUndefined();
    for (const text of fixtureText) expect(html.includes(text), `${route} contains fixture text "${text}"`).toBe(false);
  }
});

test('development-only routes are 404 in production', async ({ request }) => {
  const routes = devRoutes();
  expect(routes).toEqual(expect.arrayContaining(['/home-fixture/in-progress', '/project-fixture/full', '/project-fixture/about-full', '/shell-preview']));
  for (const route of routes) expect((await request.get(route)).status(), route).toBe(404);
});
