import type { ComponentProps, ReactNode } from 'react';
import '@/styles/article.css';

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return <aside className="article-note"><strong>{title}</strong>{children}</aside>;
}
export function EditorialQuestion({ children, supporting }: { children: ReactNode; supporting?: string }) {
  return <aside className="article-question"><p className="article-question-text">{children}</p>{supporting && <p className="article-question-support">{supporting}</p>}</aside>;
}
export function Figure({ children, caption }: { children: ReactNode; caption: string }) {
  return <figure className="article-figure">{children}<figcaption>{caption}</figcaption></figure>;
}
export function Table(props: ComponentProps<'table'>) {
  return <div className="article-table" role="region" aria-label="Table" tabIndex={0}><table {...props} /></div>;
}

export function CodeBlock({ label, code }: { label: string; code: string }) {
  return <div className="article-code" role="group" aria-label={label}><p className="article-code-label">{label}</p><pre tabIndex={0}><code>{code}</code></pre></div>;
}

type DiagramStep = { label?: string; detail: string; connector?: string };
// Conceptual diagram: stacked nodes joined by short connector labels (Figma "System architecture / conceptual").
export function ArchitectureDiagram({ title, kicker, caption, steps }: { title: string; kicker: string; caption: string; steps: readonly DiagramStep[] }) {
  return <figure className="article-diagram">
    <h2>{title}</h2>
    <p className="article-diagram-kicker">{kicker}</p>
    <ol className="article-diagram-map">{steps.map((step, index) => <li key={index}><div className="article-diagram-node">{step.label && <strong>{step.label}</strong>}<span>{step.detail}</span></div>{step.connector && <p className="article-diagram-connector">{step.connector}</p>}</li>)}</ol>
    <figcaption>{caption}</figcaption>
  </figure>;
}
