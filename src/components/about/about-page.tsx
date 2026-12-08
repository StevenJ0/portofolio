import Link from 'next/link';
import { SiteShell } from '@/components/shell/site-shell';
import { sectionNumber } from '@/components/shell/sections';
import type { AboutContent } from '@/content/about';
import { sectionVisibility } from '@/content/selectors';
import '@/styles/about.css';

const pad = (n: number) => String(n).padStart(2, '0');

/** About (Figma 151:89). Rail, lead, location, closing and chapters render only when the data has them. */
export function AboutPage({ content }: { content: AboutContent }) {
  const visibility = sectionVisibility();
  const number = sectionNumber('about', visibility);
  const rail = content.profile?.length ? content.profile : undefined;
  const links = content.closing?.links ?? [];
  const [primary, secondary] = links;
  // Draft marker: development only. Production never shows it.
  const draft = content.status === 'draft' && process.env.NODE_ENV !== 'production';
  return <SiteShell surface="about" visibility={visibility}><div className="about-page">
    <header className="about-head editorial-container">
      <Link className="about-back" href="/"><span aria-hidden="true">← </span>back to home</Link>
      <div className="about-title-row">
        <div><p className="about-kicker" aria-hidden="true">§ {number} / About</p><h1>{content.title}</h1></div>
        {draft && <p className="about-draft">Draft copy — to verify</p>}
      </div>
      {content.lead && <p className="about-lead">{content.lead}</p>}
      {content.location && <p className="about-location">{content.location}</p>}
    </header>
    <div className="about-body editorial-container" data-rail={rail ? undefined : 'none'}>
      {rail && <aside className="about-rail" aria-label="Profile">
        <p className="about-rail-title" aria-hidden="true">Profile</p>
        <dl>{rail.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
        <p className="about-rail-count"><span aria-hidden="true">{content.sections.length} {content.sections.length === 1 ? 'chapter' : 'chapters'} ↓</span></p>
      </aside>}
      <div className="about-chapters">
        {content.sections.map((section, index) => {
          const id = `about-${section.heading.replace(/\W+/g, '-').toLowerCase()}`;
          return <section className="about-section" key={section.heading} aria-labelledby={id}>
            <span className="about-number" data-number={pad(index + 1)} aria-hidden="true" />
            <div className="about-copy"><h2 id={id}>{section.heading}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}{section.facts && <dl className="about-facts">{section.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}</div>
          </section>;
        })}
      </div>
    </div>
    {content.closing && <section className="about-closing" aria-label="Continue"><div className="editorial-container about-closing-inner">
      <p>{content.closing.text}</p>
      {primary && <div className="about-closing-links">
        <a className="about-closing-action" href={primary.href}>{primary.label} <span aria-hidden="true">→</span></a>
        {secondary && <a className="about-closing-secondary" href={secondary.href}>{secondary.label} <span aria-hidden="true">→</span></a>}
      </div>}
    </div></section>}
  </div></SiteShell>;
}
