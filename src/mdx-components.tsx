import type { MDXComponents } from 'mdx/types';
import { ArchitectureDiagram, CodeBlock, Note, Figure, Table, EditorialQuestion } from '@/components/article/article';

export function useMDXComponents(): MDXComponents {
  return { ArchitectureDiagram, CodeBlock, Note, Figure, Table, EditorialQuestion, table: Table };
}
