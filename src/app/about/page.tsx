import type { Metadata } from 'next';
import { AboutPage } from '@/components/about/about-page';
import { about } from '@/content/about';

const title = 'About — Steven Jonathan Sihombing';
export const metadata: Metadata = { title, description: about.lead, openGraph: { title, description: about.lead }, twitter: { card: 'summary', title, description: about.lead } };
export default function About() { return <AboutPage content={about} />; }
