import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/shell/site-shell';
import { ExperienceList } from '@/components/home/experience';
import '@/styles/home.css';

export default function DialogPreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <SiteShell><div className="editorial-container"><h1>Dialog fixture</h1><ExperienceList items={[
    { organization: 'Synthetic internship', role: 'Fixture role', period: 'Test period', type: 'internship', problem: 'A synthetic problem for testing.', approach: 'A synthetic approach for testing.', outcome: 'A synthetic outcome for testing.', related: { href: '/projects', title: 'Synthetic related project' } },
    { organization: 'Synthetic training', role: 'Fixture training', period: 'Test period', type: 'training', problem: 'A synthetic challenge for testing.', approach: 'A synthetic approach for testing.', outcome: 'A synthetic learning outcome for testing. '.repeat(24) },
  ]} /></div></SiteShell>;
}
