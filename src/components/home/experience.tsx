'use client';
import * as Dialog from '@radix-ui/react-dialog';
import type { Experience } from '@/content/experiences';
type ExperienceView = Pick<Experience, 'organization' | 'role' | 'period' | 'type'> & { problem?: string; approach?: string; outcome?: string; related?: { href: string; title: string } };

export function ExperienceList({ items }: { items: readonly ExperienceView[] }) {
  return <div className="experience-list">{items.map(item => <Dialog.Root key={item.organization}>
    <Dialog.Trigger className="experience-trigger"><span><strong>{item.organization}</strong><span>{item.role}{item.type === 'training' ? ' · Training' : ''}</span></span><span className="experience-period">{item.period}</span></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="experience-overlay" /><Dialog.Content className="experience-dialog" aria-describedby={undefined}>
      <div className="dialog-heading"><div className="dialog-title-row"><Dialog.Title>{item.organization}</Dialog.Title><Dialog.Close className="dialog-close" aria-label="Close">Close</Dialog.Close></div><p>{item.role}{item.type === 'training' ? ' · Training' : ''}</p><p className="dialog-period">{item.period}</p></div>
      {item.problem && item.approach && item.outcome ? <div className="dialog-narrative">{[[item.type === 'training' ? 'The challenge' : 'The problem', item.problem], [item.type === 'training' ? 'My approach' : 'My solution', item.approach], [item.type === 'training' ? 'What I learned' : 'The outcome', item.outcome]].map(([label, text]) => <div className="dialog-row" key={label}><p>{label}</p><p>{text}</p></div>)}{item.related && <a href={item.related.href}>{item.related.title}</a>}</div> : <p className="dialog-pending">The details of this experience are being prepared.</p>}
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>)}</div>;
}
