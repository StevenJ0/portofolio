import type { ReactNode } from 'react';

/** "§ 01" marker, large title and a small mono note. The h2 is the keyboard-focus target of the nav. */
export function SectionHead({ number, title, aside, flag }: { number: string; title: string; aside?: ReactNode; flag?: string }) {
  return <header className="section-head">
    <div><p className="section-number" aria-hidden="true">§ {number}</p><h2>{title}{flag && <span className="section-flag">{flag}</span>}</h2></div>
    {aside && <p className="section-aside">{aside}</p>}
  </header>;
}
