import type { Project } from './projects';
import type { Experience } from './experiences';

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
    for (const url of [p.repository, p.live]) if (url) {
      let parsed: URL;
      try { parsed = new URL(url); } catch { throw new Error(`Invalid URL: ${p.slug}`); }
      if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error(`Unsafe URL: ${p.slug}`);
    }
    if (p.status === 'published' && (!p.summary?.trim() || !p.year || !p.article)) throw new Error(`Published project missing summary, year or article: ${p.slug}`);
    if (p.article && (p.article !== `src/content/articles/${p.slug}.mdx` || !exists(p.article))) throw new Error(`Invalid or missing article: ${p.slug}`);
    for (const asset of p.assets ?? []) if (!/^public\/[a-zA-Z0-9_./-]+$/.test(asset) || asset.includes('..') || !exists(asset)) throw new Error(`Invalid or missing asset: ${p.slug}`);
    if (p.hero && (!/^\/images\/[a-zA-Z0-9_./-]+$/.test(p.hero.src) || p.hero.src.includes('..') || !exists(`public${p.hero.src}`) || !p.hero.alt.trim() || !p.hero.caption.trim() || !Number.isInteger(p.hero.width) || !Number.isInteger(p.hero.height) || p.hero.width <= 0 || p.hero.height <= 0)) throw new Error(`Invalid hero figure: ${p.slug}`);
  }
  for (const p of projects) for (const related of p.related ?? []) if (!slugs.has(related) || related === p.slug) throw new Error(`Invalid related project: ${p.slug} → ${related}`);
}

export function validateExperiences(items: readonly Experience[], projects: readonly Project[]): void {
  for (const item of items) {
    if (!item.organization.trim() || !item.role.trim() || !item.period.trim() || !['internship', 'training'].includes(item.type)) throw new Error('Invalid experience metadata');
    if (!['draft', 'published'].includes(item.status)) throw new Error('Invalid experience status');
    if (item.status === 'published' && (!item.problem?.trim() || !item.approach?.trim() || !item.outcome?.trim())) throw new Error(`Published experience missing narrative: ${item.organization}`);
    if (item.relatedProject && !projects.some(project => project.slug === item.relatedProject)) throw new Error(`Invalid experience related project: ${item.relatedProject}`);
  }
}
