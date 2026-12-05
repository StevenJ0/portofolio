import { notFound } from 'next/navigation';
import { HomePage } from '@/components/home/home';
export default function HomePreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <HomePage />;
}
