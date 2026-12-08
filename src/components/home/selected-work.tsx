import Link from 'next/link';
import type { Project } from '@/content/projects';
import { selectedWork } from '@/content/selectors';

function Pipeline({ nodes, label }: { nodes: readonly string[]; label: string }) {
  // The connecting arrow is each item's ::after, so a wrap can never separate it from the item before it.
  return <ol className="work-pipeline" aria-label={label}>{nodes.map(node => <li key={node}><span className="work-node">{node}</span></li>)}</ol>;
}

const InProgress = () => <span className="work-tag">In progress</span>;

/** Option B: one lead plate and a compact index. The tag shows only for stage 'in-progress'; nothing reserves space for it. */
export function SelectedWork({ projects, basePath }: { projects: readonly Project[]; basePath: string }) {
  const { lead, rest, flagged, plate } = selectedWork(projects);
  if (!lead) return <p className="home-empty">No projects have been published yet.</p>;
  const plateLabel = (project: Project, prefix?: string) => [prefix, `Plate ${plate(project)}`, project.category].filter(Boolean).join(' · ');
  return <div className={`work-board${rest.length ? '' : ' work-board-single'}`}>
    <article className="work-card work-lead">
      <div className="work-meta"><p>{plateLabel(lead, flagged ? 'Featured' : undefined)}</p>{lead.stage === 'in-progress' && <InProgress />}</div>
      <span className="work-number" data-number={plate(lead)} aria-hidden="true" />
      <h3 className="work-title"><Link className="work-link" href={`${basePath}/${lead.slug}`}>{lead.title}</Link></h3>
      {lead.summary && <p className="work-summary">{lead.summary}</p>}
      {lead.pipeline && <div className="work-pipeline-block"><p className="work-meta-label">Pipeline</p><Pipeline nodes={lead.pipeline} label={`${lead.title} pipeline`} /></div>}
      <div className="work-foot"><p>{lead.technologies?.join(' · ')}</p><span aria-hidden="true">read the case →</span></div>
    </article>
    {rest.length > 0 && <div className="work-index">{rest.map(project => <article className="work-card work-row" key={project.slug}>
      <div className="work-meta"><p>{plateLabel(project)}</p>{project.stage === 'in-progress' ? <InProgress /> : <span className="work-arrow" aria-hidden="true">→</span>}</div>
      <div className="work-row-title"><span className="work-number" data-number={plate(project)} aria-hidden="true" /><h3 className="work-title"><Link className="work-link" href={`${basePath}/${project.slug}`}>{project.title}</Link></h3></div>
      {project.summary && <p className="work-summary">{project.summary}</p>}
      {project.pipeline && <Pipeline nodes={project.pipeline} label={`${project.title} pipeline`} />}
    </article>)}</div>}
  </div>;
}
