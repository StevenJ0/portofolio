import { chromium, type FullConfig } from '@playwright/test';

// Synchronises the suite with the Next dev server before any worker starts.
// Root cause of the cold-start flake: on its first request, each dynamic route family with generateStaticParams
// (/home-fixture/[scenario], /project-fixture/[scenario]) does an unlocked read-modify-write of .next/prerender-manifest.json.
// Two families compiling concurrently can read the other's half-written file ("Unexpected end of JSON input" → HTTP 500).
// Once every family has written its entry the manifest no longer changes, so warming them one at a time removes the race;
// Second cause: Turbopack compiles client chunks lazily, on the first browser request for them, so the first test of
// each route made parallel workers trigger client compilation at once and the server stalled for ~20 s (page.goto timeouts
// in home/dialog specs). Loading every route in a real browser until `load` compiles server and client output up front.
// One URL per route family the suite opens or clicks into (a family compiles once; MDX detail pages are the slowest).
const ROUTES = [
  '/home-fixture/in-progress', '/project-fixture/full', // dynamic families that write the manifest, first and sequentially
  '/projects-fixture/fixture-walletx', '/projects-preview/phase3-fixture',
  '/', '/about', '/projects', '/projects/walletx', '/home-preview', '/shell-preview', '/projects-preview', '/projects-fixture',
  '/dialog-preview', '/article-preview', '/loader-preview',
];

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use.baseURL;
  if (!baseURL) throw new Error('globalSetup: baseURL is not configured');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const route of ROUTES) {
      const response = await page.goto(new URL(route, baseURL).href, { waitUntil: 'load', timeout: 120_000 });
      if (response?.status() !== 200) throw new Error(`globalSetup: ${route} returned ${response?.status()}`);
    }
  } finally {
    await browser.close();
  }
}
