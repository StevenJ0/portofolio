/** Year or year-month, e.g. '2026' or '2026-02'. */
export type YearMonth = string;
export type Experience = { organization: string; role: string; /** Display text, e.g. "January — February 2026". */ period: string; /** Structured dates order the log; without them the period text is parsed (validate:content warns). */ start?: YearMonth; end?: YearMonth; type: 'internship' | 'training'; /** Absent means draft: an entry is public only when explicitly 'published'. */ status?: 'draft' | 'published'; /** Optional unlabelled sentence above the story. */ lead?: string; problem?: string; approach?: string; outcome?: string; /** What was learned; shown as the third part ("What I learned") when there is no outcome. */ lesson?: string; relatedProject?: string };
// Source: CONTENT.md. No outcome is claimed: the third part of each story is what was learned.
export const experiences: readonly Experience[] = [
  {
    organization: 'Telkom Regional 4', role: 'Full Stack Developer Intern', period: 'January — February 2026', start: '2026-01', end: '2026-02', type: 'internship', status: 'published', relatedProject: 'ftth-monitoring-dashboard',
    problem: 'Field divisions tracked project progress in a restricted, Google-based system that was inconvenient to use on the move.',
    approach: 'Architected and deployed an FTTH monitoring dashboard from scratch, a project-tracking tool for field divisions. Implemented defensive UX design and robust error handling to cope with slow client networks and keep tasks simple for non-technical workers. Secured internal corporate data access by engineering a Telegram bot integration with a strict, database-driven phone-number authentication system so that only authorized staff can access internal data.',
    lesson: 'Field workers were constantly on the move and already used Telegram, so the system had to adapt to their workflow instead of asking them to open yet another website.',
  },
  {
    organization: 'DBS Foundation Coding Camp', role: 'Full-Stack Web Developer', period: 'February — July 2026', start: '2026-02', end: '2026-07', type: 'training', status: 'published', relatedProject: 'investsense-ai',
    lead: 'Selected as 1 of 3,000 participants from 67,000+ national applicants.',
    approach: 'Invested 943+ hours across modern frontend (React, Vite, Zustand), scalable backend (Node.js, Express, RESTful APIs), databases (PostgreSQL/Supabase), Redis caching, and AWS cloud. Co-developed InvestSense AI in a cross-functional team, using SOLID principles to design REST APIs and microservices, with background processing and Redis caching for reliability.',
    lesson: 'The program pushed me to question whether my code was efficient and well structured, not just whether it worked.',
  },
];
