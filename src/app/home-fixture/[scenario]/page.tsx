import { notFound } from 'next/navigation';
import { HomePage } from '@/components/home/home';
import { homeScenarios } from '@/content/home-fixtures';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(homeScenarios).map(scenario => ({ scenario }));

// Dev-only: renders the home page from Figma-based scenarios (see src/content/home-fixtures.ts).
export default async function HomeFixture({ params }: { params: Promise<{ scenario: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const scenario = homeScenarios[(await params).scenario];
  if (!scenario) notFound();
  return <HomePage {...scenario} projectBasePath="/projects-fixture" />;
}
