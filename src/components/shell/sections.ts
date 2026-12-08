import type { SectionVisibility } from '@/content/selectors';

/** Home sections shown in the nav and numbered in their headings. A hidden section drops out and later numbers shift up. */
export const HOME_SECTIONS = [
  { id: 'projects', page: 'projects' },
  { id: 'experience', page: undefined },
  { id: 'about', page: 'about' },
  { id: 'now', page: undefined },
] as const;
export type HomeSectionId = (typeof HOME_SECTIONS)[number]['id'];

export function visibleSections(visibility: SectionVisibility) {
  return HOME_SECTIONS.filter(section => visibility[section.id].show).map((section, index) => ({ ...section, number: String(index + 1).padStart(2, '0') }));
}
export const sectionNumber = (id: HomeSectionId, visibility: SectionVisibility): string => visibleSections(visibility).find(section => section.id === id)?.number ?? '';
