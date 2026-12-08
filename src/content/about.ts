
// Source: CONTENT.md (owner-approved). Nothing here goes beyond that file; add personal claims only after the owner verifies them.
export type AboutFact = { label: string; value: string };
/** `facts` renders as a small labelled list (used for grouped skills); `paragraphs` may then be empty. */
export type AboutSection = { heading: string; paragraphs: readonly string[]; facts?: readonly AboutFact[] };
export type AboutLink = { label: string; href: string };
// Everything except title and sections is optional: a part without data is not rendered.
export type AboutContent = {
  status: 'draft' | 'published';
  title: string;
  lead?: string;
  location?: string;
  /** The profile rail (BASE, STUDY, …), rendered only when rows are supplied. */
  profile?: readonly AboutFact[];
  /** Home teaser; without it the lead stands in. */
  teaser?: { statement: string; role?: string; text?: string };
  sections: readonly AboutSection[];
  closing?: { text: string; links?: readonly AboutLink[] };
};

const leadership = 'I led teams that worked directly with village officials and residents in Semarang, which taught me to listen before building, to mediate disagreements, and to set clear priorities.';

export const about: AboutContent = {
  status: 'published',
  title: 'About me.',
  lead: 'Informatics student at Diponegoro University with a strong interest in software engineering and backend development. I build RESTful APIs and scalable backend systems with Golang, Node.js, PostgreSQL, Redis, and Docker, with hands-on experience in database design, caching, and test-driven development. I am now expanding into AI-powered software through retrieval-augmented generation (RAG) and LLM integration, with a strong interest in building reliable and impactful software.',
  location: 'Based in Semarang, Indonesia.',
  profile: [
    { label: 'Base', value: 'Semarang, Indonesia' },
    { label: 'Study', value: 'Informatics, Diponegoro University · GPA 3.70' },
    { label: 'Focus', value: 'Software engineering · backend development' },
    { label: 'Exploring', value: 'AI-powered software · RAG · LLM integration' },
    { label: 'Languages', value: 'Indonesian (native) · English (professional working proficiency)' },
  ],
  teaser: { statement: 'I learned to listen before building.', role: 'Chairman of Informatics Care in 2024 and KKN Team Leader in 2026.', text: leadership },
  sections: [
    { heading: 'Leadership', paragraphs: ['Chairman of Informatics Care (I-CARE) in 2024 and KKN Team Leader in 2026.', leadership] },
    { heading: 'Skills', paragraphs: [], facts: [
      { label: 'Tools', value: 'Git · GitHub · Docker · Figma · VS Code · Postman · Vercel' },
      { label: 'Technical', value: 'React.js · Next.js · TypeScript · Golang · Python (FastAPI) · Flutter · Node.js · PostgreSQL (Supabase) · Redis · Tailwind CSS · Gemini API · Telegram Bot API · RESTful API design · Clean Architecture · SOLID principles · Responsive web design' },
      { label: 'Soft skills', value: 'Problem solving · Cross-functional communication · Stakeholder collaboration · Agile/Scrum · Analytical thinking' },
    ] },
  ],
};
