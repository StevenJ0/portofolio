import type { MetadataRoute } from 'next';
import { configuredOrigin } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const origin = configuredOrigin();
  return { rules: { userAgent: '*', allow: '/' }, ...(origin && { sitemap: new URL('/sitemap.xml', origin).href }) };
}
