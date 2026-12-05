import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import { projectBySlug, publishedSlugs, relatedProjects } from '@/content/selectors';
import { loadPublishedArticle } from '@/content/article-loader';
import { ProjectDetail } from '@/components/projects/project-pages';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return publishedSlugs(projects).map(slug => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectBySlug(projects, (await params).slug);
  if (!project) notFound();
  const title = `${project.title} — Steven Jonathan Sihombing`;
  return { title, description: project.summary, openGraph: { title, description: project.summary }, twitter: { card: 'summary', title, description: project.summary } };
}
export default async function ProjectPage({ params }: Props) {
  const loaded = await loadPublishedArticle((await params).slug);
  if (!loaded) notFound();
  return <ProjectDetail {...loaded} related={relatedProjects(projects, loaded.project.slug)} />;
}
