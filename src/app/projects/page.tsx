import type { Metadata } from 'next';
import { projects } from '@/content/projects';
import { ProjectsArchive } from '@/components/projects/project-pages';
import { pageMetadata } from '@/lib/site';

const description = 'Things I’ve built, problems I’ve explored, and lessons I’m still learning.';
export const metadata: Metadata = pageMetadata({ title: 'Projects — Steven Jonathan Sihombing', description, path: '/projects' });
export default function ProjectsPage() { return <ProjectsArchive items={projects} />; }
