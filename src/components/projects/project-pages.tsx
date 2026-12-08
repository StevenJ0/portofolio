import { Fragment, type ComponentType } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { CaseStudyBlock, CaseStudySection, EvidenceStatus, Project } from '@/content/projects';
import { projectsByYear, type Neighbour } from '@/content/selectors';
import { SiteShell } from '@/components/shell/site-shell';
import '@/styles/article.css';
import '@/styles/projects.css';

const pad = (n: number) => String(n).padStart(2, '0');
const count = (n: number, one: string, many: string) => `${pad(n)} ${n === 1 ? one : many}`;

export function ProjectEntry({ project, number, href }: { project: Project; number: string; href: string }) {
  return <article className="project-entry">
    <span className="project-entry-number" aria-hidden="true">{number}</span>
    <div className="project-entry-main">
      <h3><Link href={href}>{project.title}</Link>{project.stage === 'in-progress' && <span className="project-entry-tag">In progress</span>}</h3>
      {project.summary && <p>{project.summary}</p>}
    </div>
    {project.category && <p className="project-entry-domain"><span>Domain</span> {project.category}</p>}
    <span className="project-entry-arrow" aria-hidden="true">→</span>
  </article>;
}

/** /projects (Figma 149:89): every published project, grouped by year, numbered in archive order. */
export function ProjectsArchive({ items, href = slug => `/projects/${slug}` }: { items: readonly Project[]; href?: (slug: string) => string }) {
  const groups = projectsByYear(items);
  const order = groups.flatMap(group => group.projects.map(project => project.slug));
  const total = order.length;
  return <SiteShell surface="projects">
    <div className="projects-archive editorial-container">
      <header className="archive-intro">
        <div className="archive-head">
          <div><p className="archive-kicker">§ 01 / Archive</p><h1>Projects.</h1></div>
          {total > 0 && <p className="archive-stats"><span>{count(total, 'entry', 'entries')}</span><span>{count(groups.length, 'year', 'years')} — {groups.map(group => group.year).join(', ')}</span></p>}
        </div>
        <p className="archive-lede">Things I’ve built, problems I’ve explored, and lessons I’m still learning.</p>
      </header>
      {total ? groups.map(group => <section className="archive-year" key={group.year} aria-labelledby={`year-${group.year}`}>
        <h2 id={`year-${group.year}`}>{group.year}</h2>
        <div className="archive-entries">{group.projects.map(project => <ProjectEntry key={project.slug} project={project} number={pad(order.indexOf(project.slug) + 1)} href={href(project.slug)} />)}</div>
      </section>) : <p className="archive-empty">No projects have been published yet.</p>}
      <div className="archive-end">{total > 0 && <p>{pad(total)} / {pad(total)} entries shown</p>}<Link href="/#projects">back to selected work <span aria-hidden="true">↑</span></Link></div>
    </div>
    <section className="archive-closing" aria-labelledby="archive-closing-text"><div className="editorial-container archive-closing-inner">
      <p id="archive-closing-text">Curious about a decision behind the code? I’m happy to talk.</p>
      <a className="archive-closing-action" href="#contact">Get in touch <span aria-hidden="true">→</span></a>
    </div></section>
  </SiteShell>;
}

const STATUS_LABEL: Record<EvidenceStatus, string> = { verified: 'Verified', partial: 'Partial', 'to-add': 'To add' };

function Caption({ number, children }: { number?: string; children: string }) {
  return <figcaption className="fig-caption">{number && <span className="fig-label">Fig. {number}</span>}<span>{children}</span></figcaption>;
}

function Block({ block, figure }: { block: CaseStudyBlock; figure?: string }) {
  switch (block.kind) {
    case 'text': return <p>{block.text}</p>;
    case 'list': return <ul className="chapter-list">{block.items.map(item => <li key={item}>{item}</li>)}</ul>;
    case 'quote': return <figure className="chapter-quote"><blockquote><p>{block.text}</p></blockquote>{block.cite && <figcaption>{block.cite}</figcaption>}</figure>;
    case 'code': return <figure className="chapter-code">
      <div className="code-box">
        <div className="code-head"><span>{block.language}{block.label && ` · ${block.label}`}</span>{block.note && <span>{block.note}</span>}</div>
        <pre role="region" aria-label={`${block.language} code`} tabIndex={0}><code>{block.code.split('\n').map((line, index) => <span key={index} className={line.trimStart().startsWith('//') ? 'code-line code-comment' : 'code-line'}>{line}{'\n'}</span>)}</code></pre>
      </div>
      {block.caption && <Caption number={figure}>{block.caption}</Caption>}
    </figure>;
    case 'diagram': return <figure className="chapter-diagram">
      {/* The drawing is one image to assistive tech; `alt` describes the flow. */}
      <div className="diagram-box" role="img" aria-label={block.alt}>
        {block.label && <span className="diagram-tag">{block.label}</span>}
        {block.nodes.map((node, index) => <Fragment key={index}>
          <div className="diagram-node"><span className="diagram-name">{node.name}</span>{node.detail && <span className="diagram-detail">{node.detail}</span>}{node.branch && <span className="diagram-branch"><span aria-hidden="true">↔ </span>{node.branch}</span>}</div>
          {index < block.nodes.length - 1 && <span className="diagram-via">↓{node.via ? ` ${node.via}` : ''}</span>}
        </Fragment>)}
      </div>
      {block.caption && <Caption number={figure}>{block.caption}</Caption>}
    </figure>;
    case 'evidence': return <div className="chapter-evidence"><table>
      <caption className="site-visually-hidden">Evidence</caption>
      <thead><tr><th scope="col">Scenario</th><th scope="col">Status</th></tr></thead>
      <tbody>{block.rows.map(row => <tr key={row.scenario}><td>{row.scenario}</td><td><span className="evidence-status" data-status={row.status}>{STATUS_LABEL[row.status]}</span></td></tr>)}</tbody>
    </table></div>;
  }
}

/** One chapter: number + title | body and blocks | margin notes. Without notes the body spans the notes column. */
function Chapter({ section, number, figures }: { section: CaseStudySection; number: string; figures: ReadonlyMap<CaseStudyBlock, string> }) {
  const titleId = `chapter-${section.id}-title`;
  const notes = section.notes?.length ? section.notes : undefined;
  return <section className="chapter" id={`chapter-${section.id}`} aria-labelledby={titleId} data-notes={notes ? undefined : 'none'}>
    <h2 id={titleId}><span className="chapter-number" data-number={number} aria-hidden="true" /><span className="chapter-title">{section.title}</span></h2>
    <div className="chapter-body">{section.body && <p>{section.body}</p>}{section.blocks?.map((block, index) => <Block key={index} block={block} figure={figures.get(block)} />)}</div>
    {notes && <aside className="chapter-notes" aria-labelledby={`chapter-${section.id}-notes ${titleId}`}>
      <span id={`chapter-${section.id}-notes`} className="site-visually-hidden">Notes on</span>
      {notes.map(note => <div className="chapter-note" key={note.label + note.text}><p className="chapter-note-label">{note.label}</p><p>{note.text}</p></div>)}
    </aside>}
  </section>;
}

type ProjectDetailProps = {
  project: Project;
  /** Older MDX article, used only when the project has no case study. */
  Article?: ComponentType;
  backHref?: string;
  /** Link to another project's page; defaults to `${backHref}/${slug}`. */
  href?: (slug: string) => string;
  previous?: Neighbour;
  next?: Neighbour;
};

/**
 * Project detail, Option B "Marginalia" (Figma 154:534). Body: the case study's chapters, else the MDX article,
 * else the pending variant (summary + one neutral line). Parts without data are not rendered.
 */
export function ProjectDetail({ project, Article, backHref = '/projects', href = slug => `${backHref}/${slug}`, previous, next }: ProjectDetailProps) {
  const glance = Object.entries({ Role: project.role, Type: project.type, Stack: project.technologies?.join(' · '), Year: project.yearLabel ?? project.year?.toString() })
    .filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()));
  // Without a case study, highlights become one short chapter; an MDX article keeps the page.
  const sections: readonly CaseStudySection[] = project.caseStudy?.sections ?? (project.highlights?.length && !Article ? [{ id: 'what-i-built', title: 'What I built', blocks: [{ kind: 'list', items: project.highlights }] }] : []);
  // Figures are numbered in reading order: the captioned hero first, then captioned diagrams and code.
  const figures = new Map<CaseStudyBlock, string>();
  let figure = project.hero?.caption ? 1 : 0;
  for (const section of sections) for (const block of section.blocks ?? []) if ((block.kind === 'diagram' || block.kind === 'code') && block.caption) figures.set(block, pad(++figure));
  const subtitle = project.subtitle ?? project.summary;
  const links = [{ url: project.repository, label: 'view code on GitHub' }, { url: project.live, label: 'view the project' }, ...(project.links ?? [])].filter(link => link.url);

  return <SiteShell surface="projects"><article className="project-detail">
    <header className="project-head editorial-container">
      <Link className="project-crumb" href={backHref}><span aria-hidden="true">← </span>/projects / {project.slug}</Link>
      <h1>{project.title}</h1>
      {subtitle && <p className="project-subtitle">{subtitle}</p>}
    </header>
    {glance.length > 0 && <div className="project-glance editorial-container">
      <h2 className="site-visually-hidden">At a glance</h2>
      <dl>{glance.map(([label, value]) => <div key={label}><dt><span aria-hidden="true">At a glance / </span>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>}
    {(project.hero || links.length > 0) && <div className="project-media editorial-container">
      {project.hero && <figure className="project-figure">
        <div className="project-mat"><Image src={project.hero.src} width={project.hero.width} height={project.hero.height} sizes="(max-width: 1440px) 92vw, 1248px" alt={project.hero.alt} loading="eager" /></div>
        {project.hero.caption && <Caption number="01">{project.hero.caption}</Caption>}
      </figure>}
      {links.length > 0 && <p className="project-links">{links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span></a>)}</p>}
    </div>}
    {sections.length > 0
      ? <div className="case-study editorial-container">{sections.map((section, index) => <Chapter key={section.id} section={section} number={pad(index + 1)} figures={figures} />)}</div>
      : Article
        ? <div className="editorial-reading article-prose project-article"><Article /></div>
        : <div className="project-pending editorial-container">{project.subtitle && project.summary && <p className="project-summary">{project.summary}</p>}<p className="project-pending-line">Detailed write-up coming soon</p></div>}
    {(previous || next) && <nav className="project-pager editorial-container" aria-label="More projects">
      {previous && <Link className="pager-plate pager-previous" href={href(previous.project.slug)}><span className="pager-meta"><span aria-hidden="true">← </span>Previous · Plate {previous.plate}</span><span className="pager-title">{previous.project.title}</span></Link>}
      {next && <Link className="pager-plate pager-next" href={href(next.project.slug)}><span className="pager-meta">Next <span aria-hidden="true">→</span> · Plate {next.plate}</span><span className="pager-title">{next.project.title}</span></Link>}
    </nav>}
  </article></SiteShell>;
}
