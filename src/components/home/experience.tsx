'use client';
import * as Dialog from '@radix-ui/react-dialog';
import type { Experience } from '@/content/experiences';
import { experienceLog } from '@/content/experience-log';
type ExperienceView = Pick<Experience, 'organization' | 'role' | 'period' | 'start' | 'end' | 'type'> & { lead?: string; problem?: string; approach?: string; outcome?: string; lesson?: string; related?: { href: string; title: string } };

const kind = (item: ExperienceView) => (item.type === 'training' ? 'Training' : 'Internship');

/** Option C: a log grouped by the year each entry ends in (structured start/end, else the period text), most recent first. */
export function ExperienceList({ items }: { items: readonly ExperienceView[] }) {
  return <div className="experience-list">{experienceLog(items).map(group => <div className="experience-year" key={group.year ?? 'undated'}>
    {group.year !== undefined && <p className="experience-year-label" aria-hidden="true">{group.year}</p>}
    <div className="experience-entries">{group.entries.map(item => <Dialog.Root key={item.organization}>
      <Dialog.Trigger className="experience-trigger">
        <span className="experience-kind"><span className="experience-badge">{kind(item)}</span></span>
        <span className="experience-main"><strong>{item.organization}</strong><span>{item.role}{item.type === 'training' ? ' · Training' : ''}</span></span>
        <span className="experience-side"><span className="experience-period">{item.period}</span><span className="experience-open" aria-hidden="true">open the story →</span></span>
      </Dialog.Trigger>
      <Dialog.Portal><Dialog.Overlay className="experience-overlay" /><Dialog.Content className="experience-dialog" aria-describedby={undefined}>
        <div className="dialog-heading"><div className="dialog-title-row"><Dialog.Title>{item.organization}</Dialog.Title><Dialog.Close className="dialog-close" aria-label="Close">Close</Dialog.Close></div><p>{item.role}{item.type === 'training' ? ' · Training' : ''}</p><p className="dialog-period">{item.period}</p></div>
        {item.approach && (item.outcome || item.lesson) ? <div className="dialog-narrative">{item.lead && <p className="dialog-lead">{item.lead}</p>}{[[item.type === 'training' ? 'The challenge' : 'The problem', item.problem], [item.type === 'training' ? 'My approach' : 'My solution', item.approach], item.outcome ? [item.type === 'training' ? 'What I learned' : 'The outcome', item.outcome] : ['What I learned', item.lesson]].filter((row): row is [string, string] => Boolean(row[1])).map(([label, text]) => <div className="dialog-row" key={label}><p>{label}</p><p>{text}</p></div>)}{item.related && <a href={item.related.href}>{item.related.title}</a>}</div> : <p className="dialog-pending">The details of this experience are being prepared.</p>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root>)}</div>
  </div>)}</div>;
}
