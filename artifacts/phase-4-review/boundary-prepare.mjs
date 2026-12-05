import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];if(!root||!path.basename(root).startsWith('portfolio-isolated-'))throw Error('Unsafe root');
const xp=path.join(root,'src/content/experiences.ts');let x=fs.readFileSync(xp,'utf8');x=x.replace("status: 'published'", "status: 'draft'").replace('Synthetic review narrative.','PRIVATE_DRAFT_REVIEW_SENTINEL.');fs.writeFileSync(xp,x);
const pp=path.join(root,'src/content/projects.ts');let p=fs.readFileSync(pp,'utf8');p=p.replace('"slug":"review-beta","title":"Synthetic B: A compact transaction journal","summary":"A synthetic summary about a journal used only to evaluate editorial layout and link integration.","status":"published"','"slug":"review-beta","title":"Synthetic B: A compact transaction journal","summary":"A synthetic summary about a journal used only to evaluate editorial layout and link integration.","status":"draft"');fs.writeFileSync(pp,p);

