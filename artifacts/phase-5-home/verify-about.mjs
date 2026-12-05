// Usage: node verify-about.mjs <outDir> [baseUrl]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const base = process.argv[3] ?? 'http://127.0.0.1:3210';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const results = {};
for (const width of [390, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
  const errors = [];
  page.on('response', x => { if (x.status() >= 400) errors.push(`HTTP ${x.status()} ${x.url()}`); });
  page.on('pageerror', e => errors.push(e.message));
  const res = await page.goto(`${base}/about`, { waitUntil: 'networkidle' });
  const r = { status: res.status(), errors, title: await page.title() };
  const rect = async sel => page.locator(sel).first().evaluate(el => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return { x: Math.round((b.x) * 10) / 10, y: Math.round((b.y + scrollY) * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10, font: `${s.fontSize}/${s.lineHeight} ${s.fontWeight} ls=${s.letterSpacing}`, color: s.color, family: s.fontFamily.split(',')[0] }; });
  r.header = await rect('.editorial-header');
  r.back = await rect('.about-intro .about-link');
  r.h1 = await rect('.about-intro h1');
  r.lead = await rect('.about-lead');
  r.location = await rect('.about-location');
  r.intro = await rect('.about-intro');
  r.reading = await rect('.about-reading');
  r.sections = [];
  for (let i = 0; i < 4; i++) {
    const s = page.locator('.about-section').nth(i);
    r.sections.push({ section: await s.evaluate(el => { const b = el.getBoundingClientRect(); return { x: b.x, y: Math.round((b.y + scrollY) * 10) / 10, w: b.width, h: b.height }; }), h2: await s.locator('h2').evaluate(el => { const c = getComputedStyle(el); return `${c.fontSize}/${c.lineHeight} ls=${c.letterSpacing} ${c.color}`; }), p1: await s.locator('p').nth(0).evaluate(el => { const c = getComputedStyle(el); return `${c.fontSize}/${c.lineHeight} ${c.color}`; }), p2: await s.locator('p').nth(1).evaluate(el => { const c = getComputedStyle(el); return `${c.fontSize}/${c.lineHeight} ${c.color}`; }) });
  }
  r.closing = await rect('.about-closing');
  r.closingText = await rect('.about-closing p');
  r.closingLinks = [await rect('.about-closing-links a:nth-child(1)'), await rect('.about-closing-links a:nth-child(2)')];
  r.closingHrefs = await page.locator('.about-closing-links a').evaluateAll(a => a.map(x => x.getAttribute('href')));
  r.contact = await rect('.editorial-contact');
  r.h1Count = await page.locator('h1').count();
  r.current = await page.locator('.editorial-nav a[aria-current="page"]').allTextContents();
  r.navAbout = await page.locator('.editorial-nav a', { hasText: 'About' }).getAttribute('href');
  r.overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  r.pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: path.join(out, `about-${width}.png`), fullPage: true });
  // navigation
  await page.getByRole('link', { name: 'Back to home' }).click();
  await page.waitForURL(`${base}/`);
  r.backGoesTo = new URL(page.url()).pathname;
  await page.getByRole('link', { name: 'More about me' }).click();
  await page.waitForURL(`${base}/about`);
  r.moreAboutGoesTo = new URL(page.url()).pathname;
  results[width] = r;
  await page.close();
}
writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
await browser.close();
console.log('done');
