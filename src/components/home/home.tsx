import Link from 'next/link';
import { SiteShell } from '@/components/shell/site-shell';
import { sectionNumber } from '@/components/shell/sections';
import { projects as defaultProjects, type Project } from '@/content/projects';
import { experiences as defaultExperiences, type Experience } from '@/content/experiences';
import { hasPublishedExperience, projectBySlug, sectionVisibility, selectedWork } from '@/content/selectors';
import { profile } from '@/content/profile';
import { now } from '@/content/now';
import { about } from '@/content/about';
import { ExperienceList } from './experience';
import { LivingWorkspace } from './living-workspace';
import { SectionHead } from './section-head';
import { SelectedWork } from './selected-work';
import '@/styles/home.css';

type HomePageProps = { projects?: readonly Project[]; experiences?: readonly Experience[]; projectBasePath?: string };

export function HomePage({ projects = defaultProjects, experiences = defaultExperiences, projectBasePath = '/projects' }: HomePageProps) {
  const visibility = sectionVisibility(experiences);
  const previousRole = visibility.experience.show ? experiences.find(item => item.type === 'internship') : undefined;
  // With a published entry only published ones are listed; with none (development only) the drafts are, flagged in the heading.
  const entries = hasPublishedExperience(experiences) ? experiences.filter(item => item.status === 'published') : experiences;
  const number = (id: Parameters<typeof sectionNumber>[0]) => sectionNumber(id, visibility);
  const work = selectedWork(projects);
  // The hero reads the first sentence of the approved CV lead; nothing is written twice.
  const heroDescription = about.lead?.split(/(?<=\.)\s+/).slice(0, 1).join(' ');
  const shipping = [work.lead, ...work.rest].some(project => project?.stage === 'in-progress');
  return <SiteShell visibility={visibility}>
    <section className="home-hero" aria-labelledby="home-title"><div className="editorial-container home-hero-grid">
      <div className="hero-name"><p>Hi, I’m</p><h1 id="home-title">Steven Jonathan<br />Sihombing</h1></div>
      <div className="hero-intro"><p className="hero-role">Software Engineer<br />Backend systems &amp; applied AI.</p><p className="hero-description">{heroDescription}</p><div className="hero-actions"><Link className="editorial-action editorial-action-primary" href="#projects">Selected work <span aria-hidden="true">↓</span></Link><a className="hero-resume" href={profile.resume}>View résumé <span aria-hidden="true">↗</span></a></div><div className="editorial-socials"><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={`mailto:${profile.email}`}>Email</a></div></div>
      <LivingWorkspace />
    </div></section>
    <div className="editorial-container home-content">
      {previousRole && <div className="home-context"><p>Previously at {previousRole.organization}</p><p className="home-context-location">{profile.location}</p></div>}
    </div>
    <section id="projects" className="home-section home-projects"><div className="editorial-container">
      <SectionHead number={number('projects')} title="Selected work" aside={work.lead ? (shipping ? 'Now shipping + archive' : 'Featured + archive') : undefined} />
      <SelectedWork projects={projects} basePath={projectBasePath} />
      <Link className="home-link" href="/projects">View all projects <span aria-hidden="true">→</span></Link>
    </div></section>
    {visibility.experience.show && <section id="experience" className="home-section home-experience"><div className="editorial-container">
      <SectionHead number={number('experience')} title="Experience" aside="Log — most recent first" flag={visibility.experience.flag} />
      <ExperienceList items={entries.map(({ organization, role, period, start, end, type, status, lead, problem, approach, outcome, lesson, relatedProject }) => {
        const related = status === 'published' && relatedProject ? projectBySlug(projects, relatedProject) : undefined;
        return { organization, role, period, start, end, type, ...(status === 'published' ? { lead, problem, approach, outcome, lesson, related: related ? { href: `${projectBasePath}/${related.slug}`, title: related.title } : undefined } : {}) };
      })} />
    </div></section>}
    {visibility.about.show && <section id="about" className="home-section home-about"><div className="editorial-container">
      <h2><span className="section-number" aria-hidden="true">§ {number('about')}</span>About me{visibility.about.flag && <span className="section-flag">{visibility.about.flag}</span>}</h2>
      <div className="about-grid"><p className="about-statement">{about.teaser?.statement ?? about.title}</p>{about.teaser?.role && <p className="about-role">{about.teaser.role}</p>}<div className="about-narrative">{(about.teaser?.text ?? about.lead) && <p>{about.teaser?.text ?? about.lead}</p>}<Link className="home-link" href="/about">More about me <span aria-hidden="true">→</span></Link></div>{about.location && <p className="about-location">{about.location}</p>}</div>
    </div></section>}
    {visibility.now.show && <section id="now" className="home-now"><div className="editorial-container home-now-inner"><h2>Now{visibility.now.flag && <span className="section-flag">{visibility.now.flag}</span>}</h2><div className="home-now-entries">{now.status === 'published' && now.entries.length ? now.entries.map(entry => <p key={entry}>{entry}</p>) : <p>No update has been published yet.</p>}</div></div></section>}
  </SiteShell>;
}
