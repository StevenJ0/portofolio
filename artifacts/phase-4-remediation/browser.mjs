import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const out='artifacts/phase-4-remediation';
const browser=await chromium.launch({chromiumSandbox:true});
const data={viewports:[],dialogs:[],errors:[],console:[]};
for(const width of [320,390,768,1024,1440,1920]){
 const context=await browser.newContext({viewport:{width,height:width<768?844:900}});
 const page=await context.newPage();page.on('pageerror',e=>data.errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')data.console.push(m.text());});
 await page.goto('http://127.0.0.1:3215/');await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('#projects .project-entry').count(),4);
 assert.deepEqual(await page.locator('#projects h3 a').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),['/projects/review-alpha','/projects/review-beta','/projects/review-gamma','/projects/review-delta']);
 const metrics=await page.evaluate(()=>{const selectors=['.home-hero','.hero-intro h1','.workspace img','.home-context','#projects','#experience','.experience-trigger strong','.experience-period','#about','.about-statement','.about-location','#now'];return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,fonts:performance.getEntriesByType('resource').filter(r=>/\.(woff|ttf)/.test(r.name)).map(r=>({name:r.name.split('/').pop(),transferred:r.transferSize,decoded:r.decodedBodySize})),items:selectors.map(s=>{const e=document.querySelector(s),c=getComputedStyle(e),b=e.getBoundingClientRect();return {s,x:b.x,y:b.y,width:b.width,height:b.height,font:c.fontFamily,size:c.fontSize,line:c.lineHeight,color:c.color,bg:c.backgroundColor}})}});
 data.viewports.push(metrics);
 if(width===390||width===1440){await page.screenshot({path:`${out}/populated-home-${width}.png`,fullPage:true});for(const [name,s] of [['hero','.home-hero'],['selected','#projects'],['about-now','.home-content']]){if(name==='about-now')continue;await page.locator(s).screenshot({path:`${out}/populated-${name}-${width}.png`});}await page.locator('#about').screenshot({path:`${out}/populated-about-${width}.png`});await page.locator('#now').screenshot({path:`${out}/populated-now-${width}.png`});}
 for(const [i,org] of ['Telkom Indonesia','DBS Foundation Coding Camp'].entries()){
 const trigger=page.getByRole('button',{name:new RegExp(org)});await trigger.focus();await page.keyboard.press('Enter');const dialog=page.getByRole('dialog',{name:org});await dialog.waitFor();const close=dialog.getByRole('button',{name:'Close'});assert(await close.evaluate(e=>e===document.activeElement));
 if(width===390||width===1440) await page.screenshot({path:out+'/focus-close-'+i+'-'+width+'.png'}); const sample=await dialog.evaluate(e=>{const c=getComputedStyle(e),b=e.getBoundingClientRect(),f=getComputedStyle(document.activeElement);return {x:b.x,y:b.y,width:b.width,height:b.height,font:c.fontFamily,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,outline:f.outline,focusVisible:document.activeElement.matches(':focus-visible'),focusToken:c.getPropertyValue('--editorial-focus'),bodyPointer:getComputedStyle(document.body).pointerEvents,locked:document.body.hasAttribute('data-scroll-locked')}});
 await page.keyboard.press('Shift+Tab');assert(await dialog.locator('a').evaluate(e=>e===document.activeElement)); const linkFocus=await dialog.locator('a').evaluate(e=>({outline:getComputedStyle(e).outlineStyle,color:getComputedStyle(e).outlineColor,token:getComputedStyle(e).getPropertyValue('--editorial-focus').trim()}));assert.deepEqual(linkFocus,{outline:'solid',color:'rgb(75, 89, 68)',token:'#4b5944'});if(width===390||width===1440)await page.screenshot({path:out+'/focus-link-'+i+'-'+width+'.png'});await page.keyboard.press('Tab');assert(await close.evaluate(e=>e===document.activeElement));await page.keyboard.press('Tab');assert(await dialog.locator('a').evaluate(e=>e===document.activeElement));
 await close.focus();await dialog.evaluate(e=>e.scrollTop=0);if(width===390||width===1440)await page.screenshot({path:`${out}/${i?'dbs':'telkom'}-${width}.png`});
 await dialog.evaluate(e=>e.scrollTop=e.scrollHeight);sample.scrolled=await dialog.evaluate(e=>e.scrollTop);assert.equal(sample.outline,'2px solid rgb(75, 89, 68)');assert.equal(sample.focusToken.trim(),'#4b5944');data.dialogs.push({width,org,...sample});
 await page.keyboard.press('Escape');await expect(trigger).toBeFocused();await trigger.click();await close.click();await expect(trigger).toBeFocused();
 if(width===1440){await trigger.click();await page.locator('.experience-overlay').click({position:{x:2,y:2}});await expect(trigger).toBeFocused();}
 }
 if(width===390||width===1440){const tr=page.getByRole('button',{name:/Telkom Indonesia/});await tr.click();await page.getByRole('dialog').locator('a').click();await page.waitForURL('**/projects/review-alpha');assert.equal(await page.getByRole('dialog').count(),0);await page.goBack();await page.waitForURL('http://127.0.0.1:3215/');await page.goForward();await page.waitForURL('**/projects/review-alpha');await page.goto('http://127.0.0.1:3215/');}
 await page.setViewportSize({width,height:320});await page.getByRole('button',{name:/DBS Foundation/}).click();data.dialogs.push({width,short:true,...await page.getByRole('dialog').evaluate(e=>({height:e.clientHeight,scrollHeight:e.scrollHeight,closeTop:e.querySelector('button').getBoundingClientRect().top}))});await page.keyboard.press('Escape');
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
 await context.close();
}
fs.writeFileSync(`${out}/browser-results.json`,JSON.stringify(data,null,2));await browser.close();console.log('PASS: populated homepage at six widths, both dialogs, keyboard cycle, repeated close, backdrop, related navigation, history, short viewport and reduced motion');






