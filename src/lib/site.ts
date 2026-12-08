import type { Metadata } from 'next';

/** Flip to true once the About text is final: it re-enters the sitemap and drops `noindex` (see IMPLEMENTATION_PLAN.md, Pre-release). */
export const ABOUT_INDEXABLE = false;

/** The one place that reads SITE_ORIGIN (e.g. `https://example.com`, no path). Undefined when unset. */
export function configuredOrigin(): URL | undefined {
  const origin = process.env.SITE_ORIGIN;
  if (!origin) return undefined;
  let url: URL;
  try { url = new URL(origin); } catch { throw new Error('SITE_ORIGIN must be a valid production origin'); }
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new Error('SITE_ORIGIN must be a valid production origin');
  return url;
}

/** Base for absolute URLs. Outside `next dev` and without SITE_ORIGIN there is none, so no canonical/og:url/og:image is emitted rather than a made-up domain. */
export const siteUrl = () => configuredOrigin() ?? (process.env.NODE_ENV === 'development' ? new URL('http://localhost:3000') : undefined);

export const SITE_TITLE = 'Steven Jonathan Sihombing — Portfolio';
export const SITE_DESCRIPTION = 'Portfolio of a Software Engineer specializing in Backend Development & AI Engineering.';

const OG_IMAGE = { url: '/media/og-image.jpg', width: 1200, height: 630, alt: 'Steven Jonathan Sihombing, Software Engineer, next to a clay illustration of an engineer working at a desk.' };

/** A search-snippet length: whole text if it fits, else cut at the last sentence end (or word) within the limit. */
export function metaDescription(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.’ '));
  if (sentence >= max * 0.5) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '')}…`;
}

/** Title, description, canonical, Open Graph and Twitter card for one public route. A child's openGraph replaces the layout's, so each page needs all of it. */
export function pageMetadata({ title, description, path, noindex = false }: { title: string; description?: string; path: string; noindex?: boolean }): Metadata {
  const withUrl = Boolean(siteUrl());
  description = description && metaDescription(description);
  return {
    title, description,
    ...(withUrl && { alternates: { canonical: path } }),
    ...(noindex && { robots: { index: false, follow: true } }),
    openGraph: { type: 'website', title, description, ...(withUrl && { url: path, images: [OG_IMAGE] }) },
    twitter: { card: 'summary_large_image', title, description, ...(withUrl && { images: [OG_IMAGE.url] }) },
  };
}
