import type { MetadataRoute } from 'next';
import { projects } from '@/content/projects';
import { publishedSlugs } from '@/content/selectors';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.SITE_ORIGIN;
  if (!origin) return [];
  let url: URL;
  try { url = new URL(origin); } catch { throw new Error('SITE_ORIGIN must be a valid production origin'); }
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new Error('SITE_ORIGIN must be a valid production origin');
  return ['/', '/projects', '/about', ...publishedSlugs(projects).map(slug => `/projects/${slug}`)].map(path => ({ url: new URL(path, url).href }));
}
