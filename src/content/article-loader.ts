import 'server-only';
import { projects } from './projects';
import { projectBySlug } from './selectors';
import type { Project } from './projects';

// The registry is validated during every production build. Drafts never reach the import.
export async function loadPublishedArticle(slug: string) {
  return loadArticleFromRegistry(projects, slug);
}

export async function loadArticleFromRegistry(registry: readonly Project[], slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined;
  const project = projectBySlug(registry, slug);
  if (!project?.article) return undefined;
  if (project.article !== `src/content/articles/${slug}.mdx`) throw new Error(`Invalid article reference: ${slug}`);
  const article = await import(`./articles/${project.slug}.mdx`);
  return { project, Article: article.default };
}
