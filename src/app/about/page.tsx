import type { Metadata } from 'next';
import { AboutPage } from '@/components/about/about-page';
import { notFound } from 'next/navigation';
import { about } from '@/content/about';
import { aboutVisibility } from '@/content/selectors';
import { ABOUT_INDEXABLE, pageMetadata } from '@/lib/site';

const title = 'About — Steven Jonathan Sihombing';
export const metadata: Metadata = pageMetadata({ title, description: about.lead, path: '/about', noindex: !ABOUT_INDEXABLE });
// Draft copy is not public: 404 in production (same rule as the nav item, the home teaser and the sitemap).
export default function About() {
  if (!aboutVisibility().show) notFound();
  return <AboutPage content={about} />;
}
