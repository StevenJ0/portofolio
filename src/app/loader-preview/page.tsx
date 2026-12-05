import { notFound } from 'next/navigation';
import { loadArticleFromRegistry, loadPublishedArticle } from '@/content/article-loader';
import type { Project } from '@/content/projects';

const synthetic: Project[] = [
  { slug: 'fixture', title: 'Fixture', status: 'published', summary: 'Test only', year: 2024, article: 'src/content/articles/fixture.mdx' },
  { slug: 'draft-fixture', title: 'Draft fixture', status: 'draft', article: 'src/content/articles/draft-fixture.mdx' },
  { slug: 'no-reference', title: 'No reference', status: 'published' },
  { slug: 'missing-module', title: 'Missing module', status: 'published', article: 'src/content/articles/missing-module.mdx' },
];

export default async function LoaderPreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  const loaded = await loadArticleFromRegistry(synthetic, 'fixture');
  if (!loaded) throw new Error('Fixture did not load');
  const checks = await Promise.all([
    loadArticleFromRegistry(synthetic, 'draft-fixture'),
    loadArticleFromRegistry(synthetic, 'unknown'),
    loadArticleFromRegistry(synthetic, 'no-reference'),
    loadArticleFromRegistry(synthetic, '../fixture'),
    loadPublishedArticle('walletx'),
  ]);
  let missingRejected = false;
  try { await loadArticleFromRegistry(synthetic, 'missing-module'); } catch { missingRejected = true; }
  if (checks.some(Boolean) || !missingRejected) throw new Error('Loader isolation check failed');
  const Article = loaded.Article;
  return <main><h1>Loader integration fixture</h1><Article /><p>All rejection checks passed.</p></main>;
}
