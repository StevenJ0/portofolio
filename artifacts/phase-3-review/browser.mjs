import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const root='artifacts/phase-3-review';
const browser=await chromium.launch({chromiumSandbox:true});
const report={widths:[],errors:[],warnings:[],fonts:[]};
for(const route of ['archive','detail']) {
  const context=await browser.newContext(); const page=await context.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());if(m.type()==='warning')report.warnings.push(m.text());});
  for(const width of [320,390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:900});
    const response=await page.goto('http://127.0.0.1:3215'+(route==='archive'?'/projects':'/projects/phase3-fixture'));
    await page.evaluate(()=>document.fonts.ready);
    report.widths.push(await page.evaluate(({route,status})=>({route,status,width:innerWidth,scroll:document.documentElement.scrollWidth,metrics:(route==='archive'?['.projects-archive','.archive-intro','.archive-year h2','.project-entry','.project-entry h3','.project-entry p']:['.project-intro','.project-identity h1','.project-subtitle','.project-hero','.article-prose','.project-end h2']).map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return {selector:s,x:r.x,y:r.y,w:r.width,h:r.height,font:c.fontFamily,size:c.fontSize,line:c.lineHeight,weight:c.fontWeight,padding:c.padding,margin:c.margin,border:c.borderTop};})}),{route,status:response.status()}));
    if(width===320)report.fonts.push({route,entries:await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/\.(ttf|woff)/.test(e.name)).map(e=>({name:e.name.split('/').pop(),bytes:e.transferSize,decoded:e.decodedBodySize})))});
    if(width===390||width===1440)await page.screenshot({path:`${root}/${route}-${width}.png`,fullPage:true});
  }
  if(route==='archive') {
    report.entryReuse=await page.evaluate(()=>{const entry=document.querySelector('.project-entry'),before=getComputedStyle(entry).fontFamily;const clone=entry.cloneNode(true);document.querySelector('#main-content').appendChild(clone);const after=getComputedStyle(clone).fontFamily;clone.remove();return{before,after}});
    await page.setViewportSize({width:390,height:844}); await page.goto('http://127.0.0.1:3215/projects');
    await page.keyboard.press('Tab');report.skip=await page.evaluate(()=>({text:document.activeElement.textContent,outline:getComputedStyle(document.activeElement).outline}));
    await page.keyboard.press('Enter'); report.skipTarget=await page.evaluate(()=>document.activeElement.id);
    await page.emulateMedia({reducedMotion:'reduce'});report.motion=await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior);
    await page.locator('.project-entry a').first().click(); await page.waitForURL('**/projects/phase3-fixture');report.arrivalScroll=await page.evaluate(()=>window.scrollY);
    await page.getByRole('link',{name:'← Back to Projects'}).click();await page.waitForURL('**/projects');
    await page.goBack();report.historyBack=page.url();await page.goForward();report.historyForward=page.url();
  }
  await context.close();
}
const page=await browser.newPage();
report.http=[];
for(const path of ['/projects/walletx','/projects/unknown','/projects/invalid%20slug','/projects/walletx?preview=true','/projects-preview','/projects-preview/phase3-fixture','/loader-preview','/article-preview','/images/walletx.png','/images/web-dashboard-ftth.png'])report.http.push({path,status:(await page.request.get('http://127.0.0.1:3215'+path)).status()});
report.sitemap=await(await page.request.get('http://127.0.0.1:3215/sitemap.xml')).text();
writeFileSync(`${root}/browser-results.json`,JSON.stringify(report,null,2));
await browser.close();
