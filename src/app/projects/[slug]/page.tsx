import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import { adjacentProjects, projectBySlug, publishedSlugs } from '@/content/selectors';
import { loadPublishedArticle } from '@/content/article-loader';
import { ProjectDetail } from '@/components/projects/project-pages';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return publishedSlugs(projects).map(slug => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(projects, slug);
  if (!project) notFound();
  const title = `${project.title} — Steven Jonathan Sihombing`;
  return pageMetadata({ title, description: project.summary, path: `/projects/${slug}` });
}
// Every published project has a page: case study, else MDX article, else the short pending variant.
export default async function ProjectPage({ params }: Props) {
  const project = projectBySlug(projects, (await params).slug);
  if (!project) notFound();
  const Article = project.caseStudy ? undefined : (await loadPublishedArticle(project.slug))?.Article;
  return <ProjectDetail project={project} Article={Article} {...adjacentProjects(projects, project.slug)} />;
}
