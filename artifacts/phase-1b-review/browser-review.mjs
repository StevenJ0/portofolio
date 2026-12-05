import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
(async () => {
  const root = path.dirname(fileURLToPath(import.meta.url));
  const browser = await chromium.launch({ chromiumSandbox: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const report = { widths: [], errors: [], keyboard: [] };
  page.on('pageerror', e => report.errors.push(e.message));
  page.on('console', m => { if(m.type()==='error') report.errors.push(m.text()); });
  await page.goto('http://127.0.0.1:3206/shell-preview');
  await page.evaluate(() => document.fonts.ready);
  for(const width of [320,390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:900});
    await page.evaluate(() => window.scrollTo(0,0));
    const metrics=await page.evaluate(() => {
      const sels=['.editorial-wordmark','.editorial-nav','.editorial-header-inner','.editorial-contact','.editorial-contact-copy h2','.editorial-contact-copy p','.editorial-email','.editorial-contact-links','.editorial-footer','.editorial-font-editorial','.editorial-font-code'];
      return {client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,elements:sels.map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return {selector:s,x:r.x,y:r.y,width:r.width,height:r.height,font:c.fontFamily,size:c.fontSize,weight:c.fontWeight,color:c.color,background:c.backgroundColor};}),outside:[...document.querySelectorAll('.editorial a')].filter(e=>{const r=e.getBoundingClientRect();return r.width && (r.right>innerWidth||r.x<0)}).map(e=>e.textContent)};
    });
    report.widths.push({width,...metrics});
    await page.screenshot({path:path.join(root,`full-${width}.png`),fullPage:true});
    if(width===390||width===1440){
      for(const [name,selector] of [['header','header'],['contact','.editorial-contact'],['footer','footer']]) await page.locator(selector).screenshot({path:path.join(root,`${name}-${width}.png`)});
      const box=await page.locator('.editorial-contact').boundingBox();
      const foot=await page.locator('footer').boundingBox();
      await page.screenshot({path:path.join(root,`contact-footer-${width}.png`),clip:{x:0,y:box.y,width,height:foot.y+foot.height-box.y}});
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto('http://127.0.0.1:3206/shell-preview');
  for(let i=0;i<12;i++) {await page.keyboard.press('Tab');report.keyboard.push(await page.evaluate(()=>({text:document.activeElement.textContent,outline:getComputedStyle(document.activeElement).outline,rect:document.activeElement.getBoundingClientRect().toJSON()})));if(i===0){await page.screenshot({path:path.join(root,'focus-390.png')});await page.keyboard.press('Enter');report.skipFocus=await page.evaluate(()=>document.activeElement.id);}}
  await page.emulateMedia({reducedMotion:'reduce'});
  report.reducedMotion=await page.evaluate(()=>({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,scroll:getComputedStyle(document.documentElement).scrollBehavior}));
  await page.setViewportSize({width:720,height:450});
  await page.screenshot({path:path.join(root,'reflow-200-percent-equivalent.png'),fullPage:true});
  report.reflow=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  for(const selector of ['.editorial-action-primary','.editorial-action-secondary','.editorial-email']) {await page.locator(selector).hover();report[selector]=await page.locator(selector).evaluate(e=>({color:getComputedStyle(e).color,background:getComputedStyle(e).backgroundColor,decoration:getComputedStyle(e).textDecorationLine}));}
  const cold=await browser.newContext();const fp=await cold.newPage();
  const client=await cold.newCDPSession(fp);await client.send('Network.enable');await client.send('Network.setCacheDisabled',{cacheDisabled:true});
  await fp.goto('http://127.0.0.1:3206/shell-preview');await fp.evaluate(()=>document.fonts.ready);
  report.fontCold=await fp.evaluate(()=>({fonts:performance.getEntriesByType('resource').filter(e=>/\.(ttf|woff)/.test(e.name)).map(e=>({name:e.name.split('/').pop(),start:e.startTime,duration:e.duration,transfer:e.transferSize,encoded:e.encodedBodySize,decoded:e.decodedBodySize})),faces:[...document.fonts].map(f=>({family:f.family,weight:f.weight,style:f.style,status:f.status})),preloads:document.querySelectorAll('link[rel=preload][as=font]').length}));
  await client.send('Network.setCacheDisabled',{cacheDisabled:false});await fp.reload();await fp.evaluate(()=>document.fonts.ready);
  report.fontWarm=await fp.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/\.(ttf|woff)/.test(e.name)).map(e=>({name:e.name.split('/').pop(),transfer:e.transferSize,encoded:e.encodedBodySize})));
  fs.writeFileSync(path.join(root,'browser-results.json'),JSON.stringify(report,null,2));
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
