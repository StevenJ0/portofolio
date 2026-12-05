import Link from 'next/link';
import { SiteShell } from '@/components/shell/site-shell';
import type { AboutContent } from '@/content/about';
import '@/styles/about.css';

export function AboutPage({ content }: { content: AboutContent }) {
  return <SiteShell surface="about"><div className="about-page" data-copy-status={content.status}>
    <header className="about-intro">
      <Link className="about-link" href="/">Back to home</Link>
      <h1>{content.title}</h1>
      <p className="about-lead">{content.lead}</p>
      <p className="about-location">{content.location}</p>
    </header>
    <div className="editorial-reading about-reading">
      {content.sections.map(section => <section className="about-section" key={section.heading} aria-labelledby={`about-${section.heading.replace(/\W+/g, '-').toLowerCase()}`}>
        <h2 id={`about-${section.heading.replace(/\W+/g, '-').toLowerCase()}`}>{section.heading}</h2>
        {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </section>)}
      <div className="about-closing">
        <p>{content.closing.text}</p>
        <nav className="about-closing-links" aria-label="Continue">
          {content.closing.links.map(link => <a className="about-link" key={link.label} href={link.href}>{link.label}</a>)}
        </nav>
      </div>
    </div>
  </div></SiteShell>;
}
