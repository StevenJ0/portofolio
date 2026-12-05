import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ chromiumSandbox: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const results = [];
for (const width of [320,390,768,1024,1440,1920]) {
  await page.setViewportSize({width,height:900});
  const archive = await page.goto('http://127.0.0.1:3215/projects');
  const titles = await page.locator('.project-entry h3').allTextContents();
  if (archive.status() !== 200 || titles.length !== 2 || titles.some(t => t.includes('WalletX'))) throw new Error('Archive publication failure');
  if (width===390||width===1440) await page.screenshot({path:`artifacts/phase-3/production-archive-${width}.png`,fullPage:true});
  const detail = await page.goto('http://127.0.0.1:3215/projects/phase3-fixture');
  if (detail.status() !== 200 || !(await page.locator('article').innerText()).includes('This article is synthetic test content.')) throw new Error('Published detail failed');
  if (!(await page.title()).includes('Synthetic article for route testing')) throw new Error('Metadata missing');
  const metrics=await page.evaluate(async()=>{await document.fonts.ready; return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,articleWidth:document.querySelector('.article-prose').getBoundingClientRect().width,fonts:performance.getEntriesByType('resource').filter(e=>/\.(ttf|woff)/.test(e.name)).map(e=>e.name.split('/').pop())}});
  if(metrics.documentWidth>width)throw new Error('Global overflow');
  results.push({width,titles,...metrics});
  if (width===390||width===1440) await page.screenshot({path:`artifacts/phase-3/production-detail-${width}.png`,fullPage:true});
}
for (const path of ['/projects/walletx','/projects/unknown','/projects/walletx?preview=1','/projects-preview','/loader-preview','/images/walletx.png']) if((await page.request.get('http://127.0.0.1:3215'+path)).status()!==404)throw new Error(`Expected 404: ${path}`);
const xml=await (await page.request.get('http://127.0.0.1:3215/sitemap.xml')).text();
if (!xml.includes('/projects/phase3-fixture') || xml.includes('/projects/walletx') || xml.includes('projects-preview')) throw new Error('Sitemap boundary failed');
if(errors.length)throw new Error(errors.join('\n'));
writeFileSync('artifacts/phase-3/isolated-results.json',JSON.stringify({results,sitemap:xml,errors},null,2));
await browser.close();
