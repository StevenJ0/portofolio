import { EVIDENCE_STATUSES, type CaseStudy, type Project } from './projects';
import type { Experience } from './experiences';
import { parsePeriodText, parseYearMonth } from './experience-log';

export function validateProjects(projects: readonly Project[], exists: (path: string) => boolean): void {
  const slugs = new Set<string>();
  const orders = new Set<number>();
  for (const p of projects) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug)) throw new Error(`Invalid or duplicate slug: ${p.slug}`);
    slugs.add(p.slug);
    if (!p.title.trim() || !['draft', 'published'].includes(p.status)) throw new Error(`Invalid title or status: ${p.slug}`);
    if (p.year !== undefined && (!Number.isInteger(p.year) || p.year < 1900 || p.year > new Date().getUTCFullYear())) throw new Error(`Invalid year: ${p.slug}`);
    if (p.featuredOrder !== undefined) {
      if (!Number.isInteger(p.featuredOrder) || p.featuredOrder < 1 || orders.has(p.featuredOrder)) throw new Error(`Invalid or duplicate featured order: ${p.slug}`);
      orders.add(p.featuredOrder);
    }
    if (p.stage !== undefined && p.stage !== 'in-progress') throw new Error(`Invalid stage: ${p.slug}`);
    if (p.pipeline && (p.pipeline.length < 2 || p.pipeline.some(node => !node.trim()))) throw new Error(`Invalid pipeline: ${p.slug}`);
    for (const url of [p.repository, p.live, ...(p.links ?? []).map(link => link.url)]) if (url) {
      let parsed: URL;
      try { parsed = new URL(url); } catch { throw new Error(`Invalid URL: ${p.slug}`); }
      if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error(`Unsafe URL: ${p.slug}`);
    }
    // A published project needs no article or case study: without either it gets the short pending page.
    if (p.status === 'published' && (!p.summary?.trim() || !p.year)) throw new Error(`Published project missing summary or year: ${p.slug}`);
    if (p.caseStudy) validateCaseStudy(p.caseStudy, p.slug);
    if (p.status === 'published' && p.caseStudy?.sections.some(s => s.blocks?.some(b => b.kind === 'evidence' && b.rows.some(r => r.status === 'to-add')))) throw new Error(`Published case study has evidence still marked to-add: ${p.slug}`);
    for (const text of [p.type, p.category, p.role, p.subtitle, p.yearLabel]) if (text !== undefined && !text.trim()) throw new Error(`Empty text field: ${p.slug}`);
    if (p.highlights?.some(item => !item.trim()) || p.highlights?.length === 0) throw new Error(`Invalid highlights: ${p.slug}`);
    if (p.links?.some(link => !link.label.trim())) throw new Error(`Invalid link label: ${p.slug}`);
    if (p.article && (p.article !== `src/content/articles/${p.slug}.mdx` || !exists(p.article))) throw new Error(`Invalid or missing article: ${p.slug}`);
    for (const asset of p.assets ?? []) if (!/^public\/[a-zA-Z0-9_./-]+$/.test(asset) || asset.includes('..') || !exists(asset)) throw new Error(`Invalid or missing asset: ${p.slug}`);
    if (p.hero && (!/^\/(images|media)\/[a-zA-Z0-9_./-]+$/.test(p.hero.src) || p.hero.src.includes('..') || !exists(`public${p.hero.src}`) || !p.hero.alt.trim() || (p.hero.caption !== undefined && !p.hero.caption.trim()) || !Number.isInteger(p.hero.width) || !Number.isInteger(p.hero.height) || p.hero.width <= 0 || p.hero.height <= 0)) throw new Error(`Invalid hero figure: ${p.slug}`);
  }
  if (projects.filter(p => p.featured).length > 1) throw new Error('Only one project can be featured');
  for (const p of projects) for (const related of p.related ?? []) if (!slugs.has(related) || related === p.slug) throw new Error(`Invalid related project: ${p.slug} → ${related}`);
}

const blank = (text: string | undefined) => !text?.trim();

/** Structure of a case study: chapters in array order, unique slug-like ids, non-empty text, known evidence statuses. */
export function validateCaseStudy(study: CaseStudy, slug: string): void {
  const fail = (what: string) => { throw new Error(`Invalid case study (${what}): ${slug}`); };
  if (!study.sections.length) fail('no sections');
  const ids = new Set<string>();
  for (const section of study.sections) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.id) || ids.has(section.id)) fail(`invalid or duplicate section id "${section.id}"`);
    ids.add(section.id);
    if (blank(section.title) || (section.body !== undefined && blank(section.body)) || (section.body === undefined && !section.blocks?.length)) fail(`section "${section.id}" needs a title and a body or block`);
    if (section.notes?.some(note => blank(note.label) || blank(note.text))) fail(`empty note in "${section.id}"`);
    for (const block of section.blocks ?? []) {
      if ('caption' in block && block.caption !== undefined && blank(block.caption)) fail(`empty caption in "${section.id}"`);
      if (block.kind === 'text' && blank(block.text)) fail(`empty text in "${section.id}"`);
      if (block.kind === 'list' && (!block.items.length || block.items.some(blank))) fail(`empty list in "${section.id}"`);
      if (block.kind === 'quote' && blank(block.text)) fail(`empty quote in "${section.id}"`);
      if (block.kind === 'code' && (blank(block.language) || blank(block.code))) fail(`code block in "${section.id}" needs a language and code`);
      if (block.kind === 'diagram' && (blank(block.alt) || block.nodes.length < 2 || block.nodes.some(node => blank(node.name)))) fail(`diagram in "${section.id}" needs alt text and at least two named nodes`);
      if (block.kind === 'evidence' && (!block.rows.length || block.rows.some(row => blank(row.scenario) || !EVIDENCE_STATUSES.includes(row.status)))) fail(`evidence in "${section.id}" needs rows with a scenario and a status of ${EVIDENCE_STATUSES.join(', ')}`);
    }
  }
}

/** Throws on invalid entries; returns warnings for entries still ordered by parsing their period text. */
export function validateExperiences(items: readonly Experience[], projects: readonly Project[]): string[] {
  const warnings: string[] = [];
  for (const item of items) {
    for (const date of [item.start, item.end]) if (date !== undefined && !parseYearMonth(date)) throw new Error(`Invalid experience date "${date}" (use YYYY or YYYY-MM): ${item.organization}`);
    if (item.start && item.end && item.end < item.start) throw new Error(`Experience ends before it starts: ${item.organization}`);
    if (item.start === undefined && item.end === undefined) warnings.push(`${item.organization}: no start/end; ordered by parsing "${item.period}"${parsePeriodText(item.period).year === undefined ? ' (no year found: listed last)' : ''}`);
    if (!item.organization.trim() || !item.role.trim() || !item.period.trim() || !['internship', 'training'].includes(item.type)) throw new Error('Invalid experience metadata');
    if (item.status !== undefined && !['draft', 'published'].includes(item.status)) throw new Error('Invalid experience status');
    // A published story needs what was done and what came of it (an outcome or a lesson); the problem and the lead are optional.
    if (item.status === 'published' && (!item.approach?.trim() || !(item.outcome?.trim() || item.lesson?.trim()))) throw new Error(`Published experience missing narrative: ${item.organization}`);
    for (const text of [item.lead, item.problem, item.approach, item.outcome, item.lesson]) if (text !== undefined && !text.trim()) throw new Error(`Empty experience text: ${item.organization}`);
    if (item.relatedProject && !projects.some(project => project.slug === item.relatedProject)) throw new Error(`Invalid experience related project: ${item.relatedProject}`);
  }
  return warnings;
}
