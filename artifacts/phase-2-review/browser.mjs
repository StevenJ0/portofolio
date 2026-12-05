import { chromium } from '@playwright/test';
import fs from 'node:fs';
const root = 'artifacts/phase-2-review';
const browser = await chromium.launch({ chromiumSandbox: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if(m.type()==='error') errors.push(m.text()); });
const results = [];
for(const width of [320,390,768,1024,1440]) {
  await page.setViewportSize({ width, height:900 });
  await page.goto('http://127.0.0.1:3209/article-preview');
  await page.evaluate(()=>document.fonts.ready);
  results.push(await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,elements:['article','.editorial-header-inner','h2','article p','blockquote','aside','pre code','.article-table','figcaption'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return{selector:s,x:r.x,width:r.width,font:c.fontFamily,size:c.fontSize,line:c.lineHeight,weight:c.fontWeight,color:c.color,scroll:e.scrollWidth,client:e.clientWidth}}),scrollbar:getComputedStyle(document.documentElement,'::-webkit-scrollbar-thumb').backgroundImage,fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)})));
  await page.screenshot({path:`${root}/full-${width}.png`,fullPage:true});
  if(width===390||width===1440)await page.locator('article').screenshot({path:`${root}/article-${width}.png`});
}
const keys=[];
await page.goto('http://127.0.0.1:3209/article-preview');
for(let i=0;i<16;i++){await page.keyboard.press('Tab');keys.push(await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.textContent?.slice(0,30)})));}
fs.writeFileSync(`${root}/browser.json`,JSON.stringify({results,keys,errors},null,2));
await browser.close();
