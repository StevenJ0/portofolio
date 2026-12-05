import type { MDXComponents } from 'mdx/types';
import { Note, Figure, Table, EditorialQuestion } from '@/components/article/article';

export function useMDXComponents(): MDXComponents {
  return { Note, Figure, Table, EditorialQuestion, table: Table };
}
