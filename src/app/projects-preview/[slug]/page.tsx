import { notFound } from 'next/navigation';
import { loadArticleFromRegistry } from '@/content/article-loader';
import { phase3Fixtures } from '@/content/phase3-fixtures';
import { ProjectDetail } from '@/components/projects/project-pages';
import { relatedProjects } from '@/content/selectors';
export default async function PreviewDetail({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const result = await loadArticleFromRegistry(phase3Fixtures, (await params).slug);
  if (!result) notFound();
  return <ProjectDetail {...result} backHref="/projects-preview" related={relatedProjects(phase3Fixtures, result.project.slug)} />;
}
