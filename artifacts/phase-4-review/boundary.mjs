import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b=await chromium.launch({chromiumSandbox:true}),p=await b.newPage();
await p.goto('http://127.0.0.1:3215/');assert(!(await p.content()).includes('PRIVATE_DRAFT_REVIEW_SENTINEL'));
const r=await p.request.get('http://127.0.0.1:3215/?_rsc=review',{headers:{RSC:'1'}});assert(!(await r.text()).includes('PRIVATE_DRAFT_REVIEW_SENTINEL'));
await p.getByRole('button',{name:/Telkom Indonesia/}).click();await expect(p.getByRole('dialog')).toContainText('The details of this experience are being prepared.');await p.keyboard.press('Escape');
await p.getByRole('button',{name:/DBS Foundation/}).click();assert.equal(await p.getByRole('dialog').locator('a').count(),0);
const root=fs.readFileSync('artifacts/phase-4-review/isolated-root.txt','utf8');
let chunks=0;for(const f of fs.readdirSync(root+'/.next/static/chunks',{recursive:true}))if(String(f).endsWith('.js')){chunks++;assert(!fs.readFileSync(root+'/.next/static/chunks/'+f,'utf8').includes('PRIVATE_DRAFT_REVIEW_SENTINEL'));}
await p.keyboard.press('Escape');assert.equal((await p.request.get('http://127.0.0.1:3215/projects/review-beta')).status(),404);
fs.writeFileSync('artifacts/phase-4-review/boundary-results.json',JSON.stringify({draftNarrativeHTML:'PASS',draftNarrativeRSC:'PASS',clientChunkSentinel:'PASS',chunks,draftRelatedLink:'PASS',draftRoute404:'PASS'},null,2));await b.close();console.log('PASS: draft narratives excluded from HTML/RSC/client chunks, published experience hides draft project target, draft route 404');
