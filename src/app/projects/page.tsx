import type { Metadata } from 'next';
import { projects } from '@/content/projects';
import { ProjectsArchive } from '@/components/projects/project-pages';

const description = 'Things I’ve built, problems I’ve explored, and lessons I’m still learning.';
export const metadata: Metadata = { title: 'Projects — Steven Jonathan Sihombing', description, openGraph: { title: 'Projects — Steven Jonathan Sihombing', description }, twitter: { card: 'summary', title: 'Projects — Steven Jonathan Sihombing', description } };
export default function ProjectsPage() { return <ProjectsArchive items={projects} />; }
