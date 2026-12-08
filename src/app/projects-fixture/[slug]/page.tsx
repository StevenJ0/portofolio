import { notFound } from 'next/navigation';
import { loadArticleFromRegistry } from '@/content/article-loader';
import { figmaFixtures } from '@/content/figma-fixtures';
import { adjacentProjects, projectBySlug } from '@/content/selectors';
import { ProjectDetail } from '@/components/projects/project-pages';

// Dev-only: the V3 Figma registry; WalletX renders its MDX article (45:94), the rest the pending variant.
export default async function FixtureDetail({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const { slug } = await params;
  const project = projectBySlug(figmaFixtures, slug);
  if (!project) notFound();
  const loaded = await loadArticleFromRegistry(figmaFixtures, slug);
  return <ProjectDetail project={project} Article={loaded?.Article} backHref="/projects-fixture" {...adjacentProjects(figmaFixtures, slug)} />;
}
