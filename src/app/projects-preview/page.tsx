import { notFound } from 'next/navigation';
import { ProjectsArchive } from '@/components/projects/project-pages';
import { phase3Fixtures } from '@/content/phase3-fixtures';
export default function PreviewArchive() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <ProjectsArchive items={phase3Fixtures} href={slug => `/projects-preview/${slug}`} />;
}
