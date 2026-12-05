export type Experience = { organization: string; role: string; period: string; type: 'internship' | 'training'; status: 'draft' | 'published'; problem?: string; approach?: string; outcome?: string; relatedProject?: string };
export const experiences: readonly Experience[] = [
  { organization: 'Telkom Indonesia', role: 'Full Stack Developer Intern', period: 'January — February 2026', type: 'internship', status: 'draft', relatedProject: 'ftth-monitoring-dashboard' },
  { organization: 'DBS Foundation Coding Camp', role: 'Full-Stack Web Development', period: 'February — July 2026', type: 'training', status: 'draft', relatedProject: 'investsense-ai' },
];
