import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/shell/site-shell';
import Fixture from '@/content/article-fixture.mdx';

export default function ArticlePreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <SiteShell><article className="editorial-reading article-prose"><Fixture /></article></SiteShell>;
}
