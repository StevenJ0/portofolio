// Usage: node verify.mjs <outDir> [baseUrl]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const base = process.argv[3] ?? 'http://127.0.0.1:3210';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const results = {};
const box = async (loc) => { const b = await loc.first().boundingBox(); return b && { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 }; };
const css = (loc, props) => loc.first().evaluate((el, ps) => { const s = getComputedStyle(el); return Object.fromEntries(ps.map(p => [p, s.getPropertyValue(p)])); }, props);

for (const width of [390, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
  const errors = [];
  page.on('response', x => { if (x.status() >= 400) errors.push('HTTP ' + x.status() + ' ' + x.url()); }); page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const r = { errors };
  r.fullPage = `home-${width}.png`;
  await page.screenshot({ path: path.join(out, `home-${width}.png`), fullPage: true });

  // c. Selected projects heading
  const h2 = page.locator('.home-projects h2'), intro = page.locator('.home-projects header p'), header = page.locator('.home-projects header');
  r.selected = { header: await box(header), h2: await box(h2), intro: await box(intro), h2css: await css(h2, ['font-size', 'line-height']), introcss: await css(intro, ['font-size', 'line-height', 'max-width']) };
  await header.screenshot({ path: path.join(out, `selected-${width}.png`) });

  // d. hero
  r.hero = {
    greeting: await css(page.locator('.hero-intro > p').first(), ['font-size', 'line-height']),
    h1: await css(page.locator('.hero-intro h1'), ['font-size', 'line-height', 'letter-spacing']),
    role: await css(page.locator('.hero-role'), ['font-size', 'line-height']),
    boxes: { intro: await box(page.locator('.hero-intro')), greeting: await box(page.locator('.hero-intro > p').first()), h1: await box(page.locator('.hero-intro h1')), role: await box(page.locator('.hero-role')), desc: await box(page.locator('.hero-description')), actions: await box(page.locator('.hero-intro .editorial-actions')), socials: await box(page.locator('.hero-intro .editorial-socials')), workspace: await box(page.locator('.workspace')), caption: await box(page.locator('.workspace figcaption')), context: await box(page.locator('.home-context')) },
  };
  await page.locator('.home-hero').screenshot({ path: path.join(out, `hero-${width}.png`) });
  await page.locator('.home-context').screenshot({ path: path.join(out, `context-${width}.png`) });

  // b. experience
  const exp = page.locator('.home-experience');
  const trig = page.locator('.experience-trigger');
  const t0 = trig.nth(0);
  r.experience = {
    org: await css(t0.locator('strong'), ['font-size', 'line-height', 'letter-spacing', 'color', 'font-family']),
    role: await css(t0.locator('span span').first(), ['font-size', 'line-height', 'color']),
    period: await css(t0.locator('.experience-period'), ['font-size', 'line-height', 'font-weight', 'color']),
    boxes: { trigger0: await box(t0), org: await box(t0.locator('strong')), role: await box(t0.locator('span span').first()), period: await box(t0.locator('.experience-period')), trigger1: await box(trig.nth(1)) },
    borders: [await css(trig.nth(0), ['border-bottom-width', 'border-bottom-color']), await css(trig.nth(1), ['border-bottom-width'])],
  };
  await exp.screenshot({ path: path.join(out, `experience-${width}.png`) });

  // e. about
  const stm = page.locator('.about-statement'), loc = page.locator('.about-location'), nar = page.locator('.about-narrative'), link = page.locator('.about-narrative .home-link'), label = page.locator('.home-about h2');
  r.about = { label: await box(label), statement: await box(stm), narrative: await box(nar), link: await box(link), location: await box(loc) };
  await page.locator('.home-about').screenshot({ path: path.join(out, `about-${width}.png`) });

  // a. keyboard focus: tab to first experience trigger
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  let guard = 0;
  while (!(await t0.evaluate(el => el === document.activeElement)) && guard++ < 40) await page.keyboard.press('Tab');
  r.focus = { tabsToTrigger: guard, trigger: await css(t0, ['outline-style', 'outline-width', 'outline-color', 'outline-offset']), triggerFocusVisible: await t0.evaluate(el => el.matches(':focus-visible')) };
  await t0.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(out, `focus-trigger-${width}.png`) });
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.waitForTimeout(150);
  const close = dialog.getByRole('button', { name: 'Close' });
  r.focus.closeFocused = await close.evaluate(el => el === document.activeElement);
  r.focus.closeFocusVisible = await close.evaluate(el => el.matches(':focus-visible'));
  r.focus.close = await css(close, ['outline-style', 'outline-width', 'outline-color', 'outline-offset', 'min-width', 'min-height']);
  r.focus.closeBox = await box(close);
  r.focus.dialogBox = await box(dialog);
  r.focus.dialogCss = await css(dialog, ['background-color', 'border-radius']);
  r.focus.overlay = await css(page.locator('.experience-overlay'), ['background-color']);
  await page.screenshot({ path: path.join(out, `focus-close-${width}.png`) });
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);
  r.focus.restored = await t0.evaluate(el => el === document.activeElement);

  r.overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  results[width] = r;
  await page.close();
}
writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
await browser.close();
console.log('done', out);
