import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ chromiumSandbox: true });
const page = await browser.newPage();
const evidence = [];
for (const width of [390, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('http://127.0.0.1:3215/');
  const entries = await page.locator('#projects .project-entry').allTextContents();
  if (entries.length !== 2 || !entries[0].includes('Synthetic article') || !entries[1].includes('Second synthetic')) throw new Error('Featured order invalid');
  const fonts = await page.locator('#projects .project-entry').evaluateAll(nodes => nodes.map(e => getComputedStyle(e).fontFamily));
  if (fonts.some(font => !font.includes('instrument'))) throw new Error('Unexpected project font');
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('Horizontal overflow');
  await page.screenshot({ path: `artifacts/phase-4/populated-home-${width}.png`, fullPage: true });
  await page.locator('#projects').screenshot({ path: `artifacts/phase-4/populated-projects-${width}.png` });
  evidence.push({ width, entries, fonts });
}
writeFileSync('artifacts/phase-4/populated-results.json', JSON.stringify(evidence, null, 2));
await browser.close();
