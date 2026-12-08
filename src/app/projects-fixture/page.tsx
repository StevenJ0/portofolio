import { notFound } from 'next/navigation';
import { ProjectsArchive } from '@/components/projects/project-pages';
import { figmaFixtures } from '@/content/figma-fixtures';

// Dev-only: renders the Figma V3 archive frame (43:90 / 43:177) from fixture data.
export default function FixtureArchive() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <ProjectsArchive items={figmaFixtures} href={slug => `/projects-fixture/${slug}`} />;
}
