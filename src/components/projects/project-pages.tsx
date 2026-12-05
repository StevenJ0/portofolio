import Link from 'next/link';
import Image from 'next/image';
import type { ComponentType } from 'react';
import type { Project } from '@/content/projects';
import { projectsByYear } from '@/content/selectors';
import { SiteShell } from '@/components/shell/site-shell';
import '@/styles/article.css';
import '@/styles/projects.css';

export function ProjectEntry({ project, basePath = '/projects' }: { project: Project; basePath?: string }) {
  return <article className="project-entry"><h3><Link href={`${basePath}/${project.slug}`}>{project.title}</Link></h3><p>{project.summary}</p></article>;
}

export function ProjectsArchive({ items, basePath = '/projects' }: { items: readonly Project[]; basePath?: string }) {
  const groups = projectsByYear(items);
  return <SiteShell surface="projects"><div className="projects-archive">
    <header className="archive-intro"><h1>Projects</h1><p>Things I’ve built, problems I’ve explored, and lessons I’m still learning.</p></header>
    {groups.length ? groups.map(group => <section className="archive-year" key={group.year} aria-labelledby={`year-${group.year}`}><h2 id={`year-${group.year}`}>{group.year}</h2>{group.projects.map(project => <ProjectEntry key={project.slug} project={project} basePath={basePath} />)}</section>) : <p className="archive-empty">No projects have been published yet.</p>}
    <div className="archive-closing"><p>Curious about a decision behind the work? I’m happy to talk.</p><Link href="/#projects">Back to selected work</Link></div>
  </div></SiteShell>;
}

export function ProjectDetail({ project, Article, backHref = '/projects', related = [] }: { project: Project; Article: ComponentType; backHref?: string; related?: readonly Project[] }) {
  return <SiteShell surface="projects"><article className="project-detail">
    <header className="project-intro"><Link className="project-back" href={backHref}>← Back to Projects</Link><div className="project-identity"><h1>{project.title}</h1>{(project.subtitle || project.summary) && <p className="project-subtitle">{project.subtitle || project.summary}</p>}{project.year && <p className="project-meta">{project.year}</p>}{project.role && <p>Role: {project.role}</p>}{project.technologies?.length ? <p className="project-tech">{project.technologies.join(' · ')}</p> : null}{project.repository && <a href={project.repository} target="_blank" rel="noopener noreferrer">View code on GitHub</a>}{project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">View project</a>}</div></header>
    {project.hero && <figure className="project-hero"><Image src={project.hero.src} width={project.hero.width} height={project.hero.height} sizes="(max-width: 1008px) 100vw, 960px" alt={project.hero.alt} /><figcaption>{project.hero.caption}</figcaption></figure>}
    <div className="editorial-reading article-prose"><Article /></div>
    <div className="editorial-reading project-end">{related.length > 0 && <><h2>More things I’m building</h2>{related.map(item => <p key={item.slug}><Link href={`${backHref}/${item.slug}`}>{item.title}</Link></p>)}</>}<Link href={backHref}>Back to projects</Link></div>
  </article></SiteShell>;
}
