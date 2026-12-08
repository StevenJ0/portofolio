import type { Experience } from './experiences';
import type { Project } from './projects';
import { experiences } from './experiences';
import { figmaFixtures } from './figma-fixtures';

// Dev-only scenarios for the home page (Figma 141:268 with an in-progress project, 143:89 without, and an empty Experience).
// Pipelines and domains are copied from the Figma frames to measure layout; they are unverified and never reach production.
const shape: Record<string, Pick<Project, 'category' | 'pipeline' | 'technologies'>> = {
  'fixture-chatbot-kkn-undip': { category: 'AI assistant', pipeline: ['student question', 'KKN procedures', 'grounded answer'], technologies: ['applied AI', 'source-grounded'] },
  'fixture-walletx': { category: 'personal finance', pipeline: ['Telegram', 'Go service', 'applied AI'], technologies: ['Go', 'Telegram', 'applied AI'] },
  'fixture-ftth-monitoring-dashboard': { category: 'network operations', pipeline: ['project data', 'monitoring', 'dashboard'], technologies: ['dashboard'] },
  'fixture-investsense-ai': { category: 'investment analytics', pipeline: ['market data', 'backend', 'AI', 'analytics'], technologies: ['backend', 'AI'] },
};
const base: readonly Project[] = figmaFixtures.filter(p => p.slug in shape).map(p => ({ ...p, ...shape[p.slug] }));
const flag = (slug: string, extra: Partial<Project>): Project[] => base.map(p => (p.slug === slug ? { ...p, ...extra } : p));
// Real entries made public (without a narrative: the dialog shows its pending text) so the log renders as published.
const published: readonly Experience[] = experiences.map(item => ({ ...item, status: 'published' }));

export type HomeScenario = { projects: readonly Project[]; experiences: readonly Experience[] };
export const homeScenarios: Record<string, HomeScenario> = {
  'in-progress': { projects: flag('fixture-chatbot-kkn-undip', { featured: true, stage: 'in-progress' }), experiences: published },
  'no-progress': { projects: flag('fixture-walletx', { featured: true }), experiences: published },
  // Empty states: nothing published yet (kept as an explicit scenario now that the production data is filled).
  empty: { projects: [], experiences: [] },
  'no-experience': { projects: flag('fixture-walletx', { featured: true }), experiences: [] },
};
