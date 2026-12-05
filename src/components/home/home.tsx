import Link from 'next/link';
import { SiteShell } from '@/components/shell/site-shell';
import { ProjectEntry } from '@/components/projects/project-pages';
import { projects } from '@/content/projects';
import { featuredProjects, projectBySlug } from '@/content/selectors';
import { experiences } from '@/content/experiences';
import { profile } from '@/content/profile';
import { now } from '@/content/now';
import { ExperienceList } from './experience';
import { LivingWorkspace } from './living-workspace';
import '@/styles/home.css';

export function HomePage() {
  const featured = featuredProjects(projects);
  const previousRole = experiences.find(item => item.type === 'internship');
  return <SiteShell><div className="editorial-container home-content">
    <section className="home-hero" aria-labelledby="home-title"><div className="hero-intro"><p>Hi, I’m</p><h1 id="home-title">Steven Jonathan<br />Sihombing</h1><p className="hero-role">Software Engineer<br />Backend systems &amp; applied AI.</p><p className="hero-description">Final-year Informatics student at Diponegoro University. I build full-stack products, with a focus on reliable backends and practical AI.</p><div className="editorial-actions"><Link className="editorial-action editorial-action-primary" href="#projects">Selected work</Link><a className="editorial-action editorial-action-secondary" href={profile.resume}>View résumé</a></div><div className="editorial-socials"><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={`mailto:${profile.email}`}>Email</a></div></div><LivingWorkspace /></section>
    {previousRole && <div className="home-context"><p>Previously at {previousRole.organization}</p><p className="home-context-location">{profile.location}</p></div>}
    <section id="projects" className="home-projects"><header><h2>Selected projects</h2><p>A few projects, and the problems behind them.</p></header>{featured.length ? featured.map(project => <ProjectEntry key={project.slug} project={project} />) : <p className="home-empty">No projects have been published yet.</p>}<Link className="home-link" href="/projects">View all projects</Link></section>
    <section id="experience" className="home-experience"><header><h2>Experience</h2><p>Select an experience for the short story.</p></header><ExperienceList items={experiences.map(({ organization, role, period, type, status, problem, approach, outcome, relatedProject }) => {
      const related = status === 'published' && relatedProject ? projectBySlug(projects, relatedProject) : undefined;
      return { organization, role, period, type, ...(status === 'published' ? { problem, approach, outcome, related: related ? { href: `/projects/${related.slug}`, title: related.title } : undefined } : {}) };
    })} /></section>
    <section id="about" className="home-about"><h2>About me</h2><div className="about-grid"><p className="about-statement">Curious by nature.<br /><em>An engineer by choice.</em></p><div className="about-narrative"><p>I’m Steven, a final-year Informatics student at Diponegoro University.</p><Link className="home-link" href="/about">More about me</Link></div><p className="about-location">Based in Semarang, Indonesia.</p></div></section>
    <section id="now" className="home-now"><h2>Now</h2><div>{now.status === 'published' && now.entries.length ? now.entries.map(entry => <p key={entry}>{entry}</p>) : <p>No update has been published yet.</p>}</div></section>
  </div></SiteShell>;
}
