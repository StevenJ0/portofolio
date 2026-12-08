import type { MetadataRoute } from 'next';
import { projects } from '@/content/projects';
import { aboutVisibility, publishedSlugs } from '@/content/selectors';
import { ABOUT_INDEXABLE, configuredOrigin } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const url = configuredOrigin();
  if (!url) return [];
  return ['/', '/projects', ...(ABOUT_INDEXABLE && aboutVisibility().show ? ['/about'] : []), ...publishedSlugs(projects).map(slug => `/projects/${slug}`)].map(path => ({ url: new URL(path, url).href }));
}
