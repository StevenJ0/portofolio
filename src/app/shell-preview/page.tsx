import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/shell/site-shell';

export default function ShellPreview() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return (
    <SiteShell>
      <div className="editorial-container" style={{ paddingBlock: '64px', minHeight: '900px' }}>
        <h1>Shell preview</h1>
        <p className="editorial-font-editorial">Editorial type specimen</p>
        <p className="editorial-font-code">Technical type specimen</p>
      </div>
    </SiteShell>
  );
}
