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
