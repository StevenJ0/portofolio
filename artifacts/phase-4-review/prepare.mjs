import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2];
if (!root || !path.basename(root).startsWith('portfolio-isolated-') || fs.lstatSync(root).isSymbolicLink()) throw Error('Unexpected isolated root');
const write = (p,s) => fs.writeFileSync(path.join(root,p),s);
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const items = [
 ['review-alpha','Synthetic A: Coordinating a small local service','A synthetic engineering summary with a representative amount of text, describing constraints, design decisions and a small service boundary.'],
 ['review-beta','Synthetic B: A compact transaction journal','A synthetic summary about a journal used only to evaluate editorial layout and link integration.'],
 ['review-gamma','Synthetic C: Monitoring a changing collection of records','A synthetic description long enough to span several lines on mobile while keeping the desktop entry concise and readable.'],
 ['review-delta','Synthetic D: A local document index','A final synthetic project for checking the fourth entry and featured ordering.']
 ];
write('src/content/projects.ts',read('src/content/projects.ts').replace(/^  \{ slug: '(phase3-fixture|sample-index)'.*\r?\n/gm,'').replace(/export const projects: readonly Project\[\] = \[/,`export const projects: readonly Project[] = [${items.map(([slug,title,summary],i)=>JSON.stringify({slug,title,summary,status:'published',year:2025,featuredOrder:i+5,article:`src/content/articles/${slug}.mdx`})).join(',')},`));
for(const [slug] of items)write(`src/content/articles/${slug}.mdx`,'# Synthetic review article\n\nThis is an isolated test document, not owner-approved work.');
const narrative={problem:'Synthetic review narrative. A sample team needed a clearer way to inspect a changing set of records. This text tests reading width and editorial hierarchy; it does not describe work performed by the portfolio owner.',approach:'Synthetic review narrative. The example separates input checks from presentation and keeps the interface small. Representative copy allows the actual production modal to be evaluated with realistic text length and wrapping.',outcome:'Synthetic review narrative. The example confirms that a complete three-part story can be read and dismissed. No actual achievement, metric, adoption or personal learning is claimed.'};
write('src/content/experiences.ts',read('src/content/experiences.ts').replace(/status: 'draft', relatedProject: 'ftth-monitoring-dashboard'/,`status: 'published', ...${JSON.stringify(narrative)}, relatedProject: 'review-alpha'`).replace(/status: 'draft', relatedProject: 'investsense-ai'/,`status: 'published', ...${JSON.stringify(narrative)}, relatedProject: 'review-beta'`));
write('src/content/now.ts',`export const now = {status:'published',entries:['Synthetic review update: exploring a small local index.','Synthetic review update: checking readable layouts on narrow screens.']} as const;`);
write('public/images/review-workspace.svg','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="500" viewBox="0 0 600 500"><rect width="600" height="500" fill="#e6e0d5"/><text x="300" y="250" text-anchor="middle" fill="#656057" font-size="18">Synthetic neutral test asset</text></svg>');
// Only the isolated callsite supplies an asset; the component itself is unchanged.
write('src/components/home/home.tsx',read('src/components/home/home.tsx').replace('<LivingWorkspace />','<LivingWorkspace poster={{src:"/images/review-workspace.svg",alt:"Synthetic neutral test asset",width:600,height:500}} />'));
fs.writeFileSync('artifacts/phase-4-review/isolated-root.txt',root);
console.log('Prepared isolated populated actual homepage');

