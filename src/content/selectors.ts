import type { Project } from './projects';
import { experiences, type Experience } from './experiences';
import { about, type AboutContent } from './about';
import { now, type NowContent } from './now';

export function publishedProjects(items: readonly Project[]): Project[] {
  return items.filter(p => p.status === 'published').sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity) || a.slug.localeCompare(b.slug, 'en'));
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
/** A neighbour in the archive order with its plate number (its 1-based place in that order). */
export type Neighbour = { project: Project; plate: string };
/** Previous/next in archive order, wrapping at the ends. One project: none. Two: only `next` (both would be the same project). */
export function adjacentProjects(items: readonly Project[], slug: string): { previous?: Neighbour; next?: Neighbour } {
  const ordered = publishedProjects(items);
  const index = ordered.findIndex(p => p.slug === slug);
  if (index < 0 || ordered.length < 2) return {};
  const at = (i: number): Neighbour => { const j = (i + ordered.length) % ordered.length; return { project: ordered[j], plate: String(j + 1).padStart(2, '0') }; };
  return ordered.length === 2 ? { next: at(index + 1) } : { previous: at(index - 1), next: at(index + 1) };
}
export const publishedSlugs = (items: readonly Project[]): string[] => publishedProjects(items).map(p => p.slug);

export const SELECTED_WORK_LIMIT = 4;
/** Selected work: the editor-flagged project leads; without a flag the first one does, and is not tagged featured. */
export function selectedWork(items: readonly Project[]): { lead?: Project; rest: Project[]; flagged: boolean; plate: (project: Project) => string } {
  const list = featuredProjects(items).slice(0, SELECTED_WORK_LIMIT); // the home page shows four; the archive lists every published project
  const flagged = list.find(p => p.featured);
  const lead = flagged ?? list[0];
  return { lead, rest: list.filter(p => p !== lead), flagged: flagged !== undefined, plate: p => String(list.indexOf(p) + 1).padStart(2, '0') };
}

export const hasPublishedExperience = (items: readonly Experience[] = experiences): boolean => items.some(item => item.status === 'published');

export type ExperienceVisibility = { show: boolean; flag?: 'draft' | 'empty' };
const isProduction = () => process.env.NODE_ENV === 'production';
/** The one rule for every optional section: published content shows; otherwise production hides it and development shows it, flagged. */
const gate = (published: boolean, flag: 'draft' | 'empty', production: boolean): ExperienceVisibility =>
  published ? { show: true } : production ? { show: false } : { show: true, flag };

/** Shared by the home section and the nav item. */
export const experienceVisibility = (items: readonly Experience[] = experiences, production: boolean = isProduction()): ExperienceVisibility =>
  gate(hasPublishedExperience(items), items.length ? 'draft' : 'empty', production);
/** About: the /about route, its nav item, the home teaser and the sitemap entry all follow this. */
export const aboutVisibility = (content: Pick<AboutContent, 'status'> = about, production: boolean = isProduction()): ExperienceVisibility =>
  gate(content.status === 'published', 'draft', production);
/** Now: published and non-empty, else hidden in production. */
export const nowVisibility = (content: NowContent = now, production: boolean = isProduction()): ExperienceVisibility =>
  gate(content.status === 'published' && content.entries.length > 0, content.status === 'published' ? 'empty' : 'draft', production);

export type SectionVisibility = Record<'projects' | 'experience' | 'about' | 'now', ExperienceVisibility>;
export const sectionVisibility = (items: readonly Experience[] = experiences, production: boolean = isProduction()): SectionVisibility => ({
  projects: { show: true }, experience: experienceVisibility(items, production), about: aboutVisibility(about, production), now: nowVisibility(now, production),
});
