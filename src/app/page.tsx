import type { Metadata } from 'next';
import { HomePage } from '@/components/home/home';
import { SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: '/' });

export default function Home() {
  return <HomePage />;
}
