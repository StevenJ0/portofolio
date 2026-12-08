import { notFound } from 'next/navigation';
import { AboutPage } from '@/components/about/about-page';
import { ProjectDetail, ProjectsArchive } from '@/components/projects/project-pages';
import { aboutScenarios, projectFixtures, projectScenarios, scenarioHref } from '@/content/project-fixtures';
import { adjacentProjects, projectBySlug } from '@/content/selectors';

export const dynamicParams = false;
export const generateStaticParams = () => [...Object.keys(projectScenarios), ...Object.keys(aboutScenarios), 'archive', 'archive-empty'].map(scenario => ({ scenario }));

// Dev-only: project detail scenarios full / pending / minimal and their archive, plus the About scenarios about-full / about-minimal.
export default async function ProjectFixture({ params }: { params: Promise<{ scenario: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const { scenario } = await params;
  if (scenario in aboutScenarios) return <AboutPage content={aboutScenarios[scenario]} />;
  if (scenario === 'archive-empty') return <ProjectsArchive items={[]} />;
  if (scenario === 'archive') return <ProjectsArchive items={projectFixtures} href={scenarioHref} />;
  const project = projectBySlug(projectFixtures, projectScenarios[scenario] ?? '');
  if (!project) notFound();
  return <ProjectDetail project={project} backHref="/project-fixture/archive" href={scenarioHref} {...adjacentProjects(projectFixtures, project.slug)} />;
}
