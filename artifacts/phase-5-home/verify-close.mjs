// Usage: node verify-close.mjs <outDir> [baseUrl]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const base = process.argv[3] ?? 'http://127.0.0.1:3210';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const results = {};
const rnd = n => Math.round(n * 10) / 10;

for (const width of [390, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const r = {};
  r.periods = await page.locator('.experience-period').allTextContents();
  for (const [index, name] of [[0, 'Telkom Indonesia'], [1, 'DBS Foundation Coding Camp']]) {
    const trigger = page.getByRole('button', { name: new RegExp(name) });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name });
    await dialog.waitFor();
    await page.waitForTimeout(150);
    const close = dialog.getByRole('button', { name: 'Close', exact: true });
    const d = {};
    d.ariaLabel = await close.getAttribute('aria-label');
    d.ariaSnapshot = await close.ariaSnapshot();
    d.focusedOnOpen = await close.evaluate(el => el === document.activeElement);
    const clip = async (file) => {
      const b = await dialog.boundingBox();
      const c = await close.boundingBox();
      await dialog.screenshot({ path: path.join(out, file) });
      return { x: rnd(c.x - b.x), y: rnd(c.y - b.y), w: rnd(c.width), h: rnd(c.height) };
    };
    const style = () => close.evaluate(el => { const s = getComputedStyle(el); return { color: s.color, underline: s.textDecorationLine, fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: s.fontWeight, fontFamily: s.fontFamily, outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`, outlineOffset: s.outlineOffset, focusVisible: el.matches(':focus-visible') }; });
    // focus state: close is focused by Radix on open via keyboard
    d.focus = { style: await style(), box: await clip(`close-${index}-focus-${width}.png`) };
    // default: move focus away (Tab to next? dialog traps) -> blur programmatically
    await close.evaluate(el => el.blur());
    await page.mouse.move(2, 2);
    d.default = { style: await style(), box: await clip(`close-${index}-default-${width}.png`) };
    // hover
    const c = await close.boundingBox();
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await page.waitForTimeout(100);
    d.hover = { style: await style(), box: await clip(`close-${index}-hover-${width}.png`) };
    // layout of header text (must not move relative to dialog padding)
    d.header = { title: await dialog.locator('h2').boundingBox(), role: await dialog.locator('.dialog-heading p').first().boundingBox(), period: await dialog.locator('.dialog-period').boundingBox(), dialog: await dialog.boundingBox() };
    d.right = rnd((d.header.dialog.x + d.header.dialog.width) - (c.x + c.width));
    await page.screenshot({ path: path.join(out, `modal-${index}-${width}.png`) });
    // keyboard flow: refocus, Escape, restoration
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    d.restoredToTrigger = await trigger.evaluate(el => el === document.activeElement);
    r[name] = d;
  }
  r.overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  results[width] = r;
  await page.close();
}
writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
await browser.close();
console.log('done', out);
