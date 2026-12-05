import type { Project } from './projects';

export function publishedProjects(items: readonly Project[]): Project[] {
  return items.filter(p => p.status === 'published').sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.slug.localeCompare(b.slug, 'en'));
}
export function featuredProjects(items: readonly Project[]): Project[] {
  return publishedProjects(items).filter(p => p.featuredOrder !== undefined).sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0));
}
export function projectBySlug(items: readonly Project[], slug: string): Project | undefined {
  return publishedProjects(items).find(p => p.slug === slug);
}
export function projectsByYear(items: readonly Project[]): { year: number; projects: Project[] }[] {
  const groups = new Map<number, Project[]>();
  for (const p of publishedProjects(items)) if (p.year !== undefined) groups.set(p.year, [...(groups.get(p.year) ?? []), p]);
  return [...groups].map(([year, projects]) => ({ year, projects }));
}
export function relatedProjects(items: readonly Project[], slug: string): Project[] {
  const project = projectBySlug(items, slug);
  return (project?.related ?? []).flatMap(id => { const related = projectBySlug(items, id); return related ? [related] : []; });
}
export const publishedSlugs = (items: readonly Project[]): string[] => publishedProjects(items).map(p => p.slug);
