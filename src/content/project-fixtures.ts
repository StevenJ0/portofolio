import type { Project } from './projects';
import type { AboutContent } from './about';

// Dev-only scenarios for the project detail page (Figma 154:534 Option B, 150:556 pending). Never part of the production registry.
// `full` copies the WalletX text from the Figma frame, draft markers included ("verify", "to add"): it is unverified design copy.
// `minimal` uses synthetic text. The image is the neutral placeholder: the original screenshot is not in this repository.
const placeholder = { src: '/images/project-image-unavailable.svg', width: 640, height: 360 } as const;

export const projectFixtures: readonly Project[] = [
  {
    slug: 'chatbot-kkn-undip', title: 'Chatbot KKN UNDIP', status: 'published', year: 2026, featuredOrder: 1, stage: 'in-progress',
    summary: 'An AI assistant that helps students find KKN procedures through source-grounded answers.', category: 'AI assistant',
    technologies: ['applied AI'], repository: 'https://github.com/', hero: { ...placeholder, alt: 'Placeholder image for the fixture project.' },
  },
  {
    slug: 'walletx', title: 'WalletX', status: 'published', year: 2026, featuredOrder: 2,
    summary: 'A personal finance assistant built with Go, Telegram, and applied AI.', subtitle: 'Building a reliable personal finance assistant with Go.',
    category: 'personal finance', type: 'Personal project · backend engineering', role: 'Backend developer', technologies: ['Go', 'PostgreSQL', 'Redis', 'Telegram', 'AI'],
    repository: 'https://github.com/',
    hero: { ...placeholder, alt: 'Placeholder for the WalletX Telegram screenshot shown in the design.', caption: 'Original WalletX Telegram flow: creating a category and recording an expense. Cropped from the public portfolio asset.' },
    caseStudy: { sections: [
      { id: 'problem', title: 'The problem', body: 'Recording an expense should take little effort. Turning a message into a trustworthy financial record also raises questions: can a message be delivered twice, can a dependency fail, and can an uncertain AI extraction reach storage? These are the questions this case study will explore.',
        notes: [{ label: 'Questions', text: 'three of them: duplicate delivery, dependency failure, uncertain AI extraction' }] },
      { id: 'contribution', title: 'What I worked on', body: 'The current portfolio describes my work on Telegram and IMAP ingestion, database-level duplicate prevention, and Redis fallback behavior. The final article should connect each contribution to a concrete code path and test result.',
        notes: [{ label: 'Scope', text: 'Telegram and IMAP ingestion · duplicate prevention · Redis fallback' }, { label: 'Todo', text: 'tie each item to a code path and a test' }] },
      { id: 'architecture', title: 'Architecture',
        blocks: [{ kind: 'diagram', label: 'Conceptual diagram · verify against code', caption: 'An illustrative topology using the known stack. Exact service boundaries and data paths need repository verification.',
          alt: 'Conceptual flow: Telegram and IMAP messages are ingested by the Go application, which handles AI integration, message processing and Redis caching, and writes transaction records to PostgreSQL.',
          nodes: [
            { name: 'Telegram + IMAP', detail: 'Incoming messages / ingestion sources', via: 'message ingestion' },
            { name: 'Go application', detail: 'AI integration · message processing · Redis caching and fallback concerns', via: 'transaction records' },
            { name: 'PostgreSQL', detail: 'Persistent financial records' },
          ] }],
        notes: [{ label: 'Status', text: 'conceptual — verify against code' }] },
      { id: 'consistency', title: 'Consistency boundary', body: 'Sample discussion — to verify. A repeated delivery is useful for exploring where duplicate prevention belongs. An application check may explain intent; a database constraint and transaction boundary can provide stronger guarantees under concurrency. The actual WalletX mechanism still needs evidence from the repository.',
        blocks: [
          { kind: 'quote', text: 'What happens if the same message arrives twice?', cite: 'A question to investigate in the final engineering story.' },
          { kind: 'text', text: 'Sample decision — to verify. Compare database-backed duplicate prevention with a Redis coordination approach. The article should explain the required guarantee, what happens during a cache outage, and which trade-off the implementation makes. Idempotency addresses repeated effects; concurrent access may require separate coordination.' },
          { kind: 'code', language: 'Go', label: 'Illustrative pseudocode', note: 'Not from the repository', caption: 'Illustrative pseudocode for a transaction boundary. This is not copied from the WalletX repository.',
            code: '// Illustrative pseudocode\nresult := withinTx(ctx, func(tx Tx) {\n  return tx.SaveIfNew(eventKey)\n})\nreturn acknowledge(result)' },
        ],
        notes: [{ label: 'Status', text: 'sample decision — to verify' }, { label: 'Note', text: 'idempotency covers repeated effects; concurrent access may need its own coordination' }] },
      { id: 'testing', title: 'Testing', body: 'Evidence pending. The final case study should show the test setup, expected behavior, and observed result. No test results or performance numbers are asserted in this draft.',
        blocks: [{ kind: 'evidence', rows: [{ scenario: 'Repeated delivery', status: 'to-add' }, { scenario: 'Concurrent writes / Redis outage', status: 'to-add' }] }],
        notes: [{ label: 'Status', text: 'no results or performance numbers asserted' }] },
      { id: 'reflection', title: 'Reflection', body: 'Reflection placeholder. Replace this paragraph with Steven’s own account of a difficult decision, what changed after testing, and what he would improve next. Keep the learning tied to one specific engineering experience.',
        notes: [{ label: 'Todo', text: 'replace with a first-person account tied to one engineering decision' }] },
    ] },
  },
  {
    slug: 'ftth-monitoring-dashboard', title: 'FTTH Monitoring Dashboard', status: 'published', year: 2026, featuredOrder: 3,
    summary: 'An operational dashboard for fiber network projects, built during my Telkom Indonesia internship.', category: 'network operations',
    caseStudy: { sections: [
      { id: 'overview', title: 'Overview', body: 'Synthetic fixture text. This chapter has a margin note; the project has no figure, no stack and no code link.', notes: [{ label: 'Fixture', text: 'layout check only' }] },
      { id: 'without-notes', title: 'Without notes', body: 'Synthetic fixture text. This chapter has no margin notes, so its body also takes the notes column.' },
    ] },
  },
];

/** Scenario → fixture slug, for /project-fixture/[scenario]. */
export const projectScenarios: Record<string, string> = { full: 'walletx', pending: 'chatbot-kkn-undip', minimal: 'ftth-monitoring-dashboard' };
export const scenarioHref = (slug: string) => `/project-fixture/${Object.keys(projectScenarios).find(key => projectScenarios[key] === slug) ?? slug}`;

// About scenarios (Figma 151:89), served by the same dev route. The profile rows are copied from the frame to measure layout:
// they are unverified claims and exist only here, never in src/content/about.ts.
export const aboutScenarios: Record<string, AboutContent> = {
  // Synthetic copy only: the real About lives in about.ts. This scenario is a draft with lead, rail, four chapters and a closing.
  'about-full': { status: 'draft', title: 'About me.', lead: 'Synthetic fixture lead sentence used to measure the lead style.', location: 'Based in Synthetic City.',
    sections: [1, 2, 3, 4].map(n => ({ heading: `Synthetic chapter ${n}`, paragraphs: [`Synthetic fixture paragraph ${n}a, only here to measure the chapter layout.`, `Synthetic fixture paragraph ${n}b.`] })),
    closing: { text: 'Synthetic closing text.', links: [{ label: 'See what I’m building', href: '/projects' }, { label: 'Say hello', href: 'mailto:fixture@example.invalid' }] },
    profile: [
    { label: 'Base', value: 'Semarang, Indonesia' }, { label: 'Study', value: 'Informatics, final year · Diponegoro University' },
    { label: 'Focus', value: 'backend systems · applied AI' }, { label: 'Exploring', value: 'agentic AI · data analytics' },
    { label: 'Elsewhere', value: 'student teams · community work · football' },
  ] },
  'about-minimal': { status: 'published', title: 'About me.', sections: [{ heading: 'Synthetic chapter', paragraphs: ['Synthetic fixture text. This page has no lead, no location, no profile rail and no closing.'] }] },
};
