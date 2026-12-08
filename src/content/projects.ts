/** Status of one evidence row. 'to-add' marks a missing result: allowed in dev fixtures, rejected for published projects. */
export const EVIDENCE_STATUSES = ['verified', 'partial', 'to-add'] as const;
export type EvidenceStatus = (typeof EVIDENCE_STATUSES)[number];

/** Optional blocks inside a case-study chapter, rendered in order after its body. */
export type CaseStudyBlock =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: readonly string[] }
  /** Stacked nodes joined top to bottom; `via` labels the link to the next node. `alt` is the diagram's text alternative. */
  | { kind: 'diagram'; label?: string; alt: string; caption?: string; nodes: readonly { name: string; detail?: string; via?: string; /** A node attached to this one rather than in the flow, e.g. an external service. */ branch?: string }[] }
  | { kind: 'quote'; text: string; cite?: string }
  | { kind: 'code'; language: string; label?: string; note?: string; code: string; caption?: string }
  | { kind: 'evidence'; caption?: string; rows: readonly { scenario: string; status: EvidenceStatus }[] };

/** One chapter; numbering (01, 02, …) follows array order. Needs a body or at least one block. Without notes the body takes the notes column too. */
export type CaseStudySection = { id: string; title: string; body?: string; notes?: readonly { label: string; text: string }[]; blocks?: readonly CaseStudyBlock[] };
export type CaseStudy = { sections: readonly CaseStudySection[] };

export type Project = {
  slug: string;
  title: string;
  status: 'draft' | 'published';
  summary?: string;
  subtitle?: string;
  /** Domain shown in the archive, e.g. 'personal finance'. */
  category?: string;
  /** Project type shown "at a glance", e.g. 'Personal project · backend engineering'. */
  type?: string;
  role?: string;
  technologies?: readonly string[];
  hero?: { src: string; alt: string; caption?: string; width: number; height: number };
  year?: number;
  /** Display text for the year in "at a glance" when a project spans years, e.g. '2025–2026'. `year` still groups the archive. */
  yearLabel?: string;
  featuredOrder?: number;
  /** Editor flag: this project leads Selected work. At most one; without it the first featured project leads, untagged. */
  featured?: boolean;
  /** Shipping stage, separate from publication `status`. Only 'in-progress' is shown (as a tag). */
  stage?: 'in-progress';
  /** Short flow shown on home cards, e.g. ['Telegram', 'Go service', 'applied AI']; the last node is emphasised. */
  pipeline?: readonly string[];
  /** Long-form MDX article (older format). A published project with neither this nor `caseStudy` gets the short pending page. */
  article?: string;
  caseStudy?: CaseStudy;
  /** Short list shown as a "What I built" chapter when there is no case study or article. */
  highlights?: readonly string[];
  repository?: string;
  live?: string;
  /** Further public links, e.g. a team repository. */
  links?: readonly { label: string; url: string }[];
  assets?: readonly string[];
  related?: readonly string[];
};

// Source: CONTENT.md (owner-approved). Order is the Selected work order. Nothing here goes beyond that file.
export const projects: readonly Project[] = [
  {
    slug: 'walletx', title: 'WalletX', status: 'published', year: 2026, featuredOrder: 1, featured: true,
    type: 'Team project · backend engineering', role: 'Backend developer',
    technologies: ['Go', 'Gin', 'PostgreSQL (Supabase)', 'sqlc', 'pgvector', 'Gemini API'],
    repository: 'https://github.com/asyersamuel/walletx-be/tree/core/script',
    summary: "A personal finance assistant that records expenses from receipt photos and bank notification emails instead of manual forms. The Go backend uses Gemini to extract transactions and to answer questions about a user's own spending through retrieval over pgvector embeddings, and is built test-first.",
    caseStudy: { sections: [
      { id: 'problem', title: 'The problem', body: "Most finance apps make you do the work: open the app, fill in a form, pick a category. I wanted the opposite. Send a photo of a receipt, or forward a bank email, and the transaction records itself. WalletX is my attempt at that." },
      { id: 'what-it-does', title: 'What it does',
        body: "WalletX has gone through two stages. The first version, built between February and May 2026, captured bank notification emails over IMAP, parsed bank and e-wallet formats with regex and Gemini, linked a Telegram account for a bot, and cached summaries in Redis. The rewrite, which I worked on from September, focuses on the following:",
        blocks: [{ kind: 'list', items: [
          "Google sign-in with JWT, and user-defined categories.",
          "Receipt upload: a photo is saved, a pending transaction is created, and Gemini extracts the merchant, amount, date, and category.",
          "Semantic search: each transaction is embedded by a background job and stored in PostgreSQL with pgvector.",
          "A chat that answers questions about your own spending: the question is embedded, the most similar transactions are retrieved, and Gemini answers from them. Retrieval is always scoped to the signed-in user.",
        ] }],
        notes: [{ label: 'Receipt upload', text: "Receipt upload accepts JPEG, PNG, GIF, or WebP, up to 10 MiB." }] },
      { id: 'architecture', title: 'Architecture',
        body: "The backend is written in Go with Gin and PostgreSQL on Supabase. Every feature follows the same layers: a handler receives the request, a service holds the business logic, and a repository talks to the database. After the first version grew quickly, I rewrote it into self-contained modules (auth, users, categories, transactions, and ai) with type-safe SQL generated by sqlc. Two details I care about: a receipt is saved as a pending transaction first and completed by the extraction step, so a slow or failed AI call never loses the upload; and embeddings are generated by a background job instead of inside the request.",
        blocks: [{ kind: 'diagram', caption: "Simplified view of the current version.",
          alt: "Diagram of the current WalletX backend. Receipt photo and chat requests go to the Go API, which is organised as handler, service, and repository. The Go API stores and reads data in PostgreSQL with pgvector. Gemini, used for extraction, embeddings, and chat, is connected to the Go API.",
          nodes: [{ name: "Receipt photo and chat requests" }, { name: "Go API (handler -> service -> repository)", branch: "Gemini (extraction, embeddings, chat)" }, { name: "PostgreSQL + pgvector" }] }],
        notes: [{ label: 'Embeddings', text: "Embeddings use 768 dimensions with cosine similarity." }] },
      { id: 'test-first', title: 'Why test-first',
        body: "I wrote the authentication, categories, and transactions modules test-first. A failing test makes me state what the code should do before I write it, and it tells me right away when a change breaks something. It also made the rewrite safer, because I could restructure the code and know immediately if behavior broke. One concrete case is creating a transaction while its category is being deleted. The insert validates the category inside the same SQL statement using a common table expression with a row lock, and a test reproduces the race with two concurrent operations to prove that nothing is inserted.",
        notes: [{ label: 'Race test', text: "The race test holds a lock on the category while a create runs concurrently." }] },
    ] },
    highlights: [
      'Built a production-ready backend in Golang using layered architecture (Handler-Service-Repository) and test-driven development.',
      'Improved data safety with type-safe SQL, transaction locking, and Common Table Expressions (CTEs) to keep data consistent during concurrent requests.',
      'Built a secure AI-powered RAG pipeline with Gemini AI for automatic transaction extraction and semantic search, with strict per-user data isolation.',
      'Improved API security with DTOs and custom validation to prevent mass assignment and hide sensitive database errors.',
    ],
  },
  {
    slug: 'investsense-ai', title: 'InvestSense AI', status: 'published', year: 2026, featuredOrder: 2,
    hero: { src: '/media/projects/investsense-landing.webp', width: 1915, height: 908, alt: "InvestSense AI landing page with the headline 'Empowering rationality in market turbulence'", caption: 'Landing page of InvestSense AI.' },
    type: 'Team capstone project (DBS Coding Camp)', role: 'Backend developer',
    technologies: ['Node.js (Express)', 'Python (FastAPI)', 'PostgreSQL (Supabase)', 'Redis', 'Yahoo Finance API', 'GNews API', 'Vercel', 'Hugging Face Spaces'],
    repository: 'https://github.com/StevenJ0/investsense-be',
    links: [{ label: 'view the team frontend', url: 'https://github.com/ricoaldy-e/investsense-ai' }],
    summary: 'An anti-FOMO stock mentoring platform for beginner Indonesian investors. My Node.js backend orchestrates Supabase data, a Redis context cache, and two Python FastAPI services (AI and data science) that power chat, RSI indicators, and news sentiment for IDX stocks.',
    caseStudy: { sections: [
      { id: 'problem', title: 'The problem', body: "Beginner investors in Indonesia often buy because everyone else is buying. InvestSense AI is an anti-FOMO stock mentor: it puts price history, technical indicators, and news sentiment in front of you before you decide. We built it as the capstone project of DBS Foundation Coding Camp 2026, and I was the backend developer." },
      { id: 'what-it-does', title: 'What it does', blocks: [{ kind: 'list', items: [
        "A catalog of IDX stocks with price charts and RSI indicators.",
        "A watchlist for the stocks you follow.",
        "Market news, each article labelled positive, negative, or neutral by AI.",
        "A chat assistant that answers questions about a stock from real data, for example \"What is the outlook for BBCA today?\"",
      ] }] },
      { id: 'architecture', title: 'Architecture',
        body: "My part is the Node.js and Express backend. It is the gateway for the whole product: it handles sign-in, scheduled jobs, and the business logic, and it delegates the heavy work to two Python FastAPI services that only the backend can call. Data lives in Supabase (PostgreSQL), and a Redis cache with namespaced keys holds stock quotes, RSI values, price history, and chat context. If Redis goes down, the backend keeps working by reading from the database instead.",
        blocks: [
          { kind: 'text', text: "A daily pipeline keeps the data fresh: it ingests prices, calculates the 14-day RSI, and runs news sentiment for the stocks on watchlists, writing results with upserts so a repeated run never creates duplicates." },
          { kind: 'diagram', caption: "Simplified view of the current version.",
            alt: "Diagram of the current InvestSense AI backend. The client app calls the Node.js API gateway, which handles authentication, jobs, and controllers. The gateway reads and writes Supabase PostgreSQL and the Redis cache, and it is connected to the Python AI and data-science services built with FastAPI.",
            nodes: [{ name: "Client app" }, { name: "Node.js API gateway (auth, jobs, controllers)", branch: "Python AI and data-science services (FastAPI)" }, { name: "Supabase PostgreSQL and Redis cache" }] },
        ] },
      { id: 'decision-under-pressure', title: 'A decision under pressure', body: "Late one night, Yahoo Finance blocked the backend's IP address. Switching to a paid data provider was not realistic for a student project, so I wrote a local ingestion script that fetched the market data and pushed it straight into Supabase. The application then served prices and indicators from its own database instead of scraping Yahoo from the cloud, and it kept running until the deadline. It was a quick fix, not a final design, and I treated it that way: it gave me room to isolate the problem and stabilize the pipeline afterwards." },
    ] },
    highlights: [
      'Architected scalable REST APIs in Node.js with Clean Architecture and a multi-tier Redis cache with namespaced keys for stock quotes, RSI indicators, and chatbot context, with fail-open error handling so cache outages degrade gracefully.',
      'Built an automated daily pipeline: Yahoo Finance OHLCV ingestion, RSI-14 calculation through a Python microservice, and AI news sentiment for watchlisted IDX stocks, with Supabase upserts to avoid duplicate records.',
    ],
  },
  {
    slug: 'rekan-wicara', title: 'Rekan Wicara', status: 'published', year: 2026, featuredOrder: 3,
    type: 'Team competition project', role: 'Backend and data',
    technologies: ['FastAPI', 'Supabase', 'Wav2Vec2', 'React Native / Expo (team)'],
    repository: 'https://github.com/ricoaldy-e/rekanwicara',
    summary: 'A mobile app built for a 2026 competition, giving Deaf and hard-of-hearing people who choose to practice speaking a way to train their pronunciation. It replaces audio feedback with visual indicators for lip shape and voice. I built the v2 API, authentication, Supabase persistence with row-level security, custom practice words, and the Wav2Vec2 and LLM-based instruction integration.',
    caseStudy: { sections: [
      { id: 'problem', title: 'The problem', body: "Some Deaf and hard-of-hearing people choose to practice speaking, for example to communicate in an emergency. Usual practice depends on hearing feedback: a teacher or therapist tells you whether a sound was right. Between sessions, learners have nothing they can observe themselves. We built Rekan Wicara for a 2026 competition to replace audio feedback with feedback you can see." },
      { id: 'what-it-does', title: 'What it does', blocks: [{ kind: 'list', items: [
        "You watch an example, record two to three seconds of video and sound, and see the result.",
        "Level 1 covers the vowels a, i, u, e, and o; levels 2 and 3 cover eight everyday words such as help, police, and fire.",
        "Two separate indicators, one for lips and one for voice, each with a status of matches, close, or not yet. There are no numeric scores, and every status is shown with a color, an icon, and text.",
        "A companion mode lets a helper add and edit practice words with their own videos and instructions.",
        "Recordings are deleted right after analysis, and faces are used only to measure the mouth.",
      ] }] },
      { id: 'architecture', title: 'Architecture',
        body: "The app is built with React Native and Expo. A FastAPI server extracts audio and frames with FFmpeg, measures lip shape with MediaPipe, measures voice features with Parselmouth, and recognizes the spoken sound with Wav2Vec2. A set of threshold rules turns these measurements into the statuses and one short hint. Accounts, history, and the companion's words are stored in Supabase with row-level security.",
        blocks: [
          { kind: 'text', text: "My part was the backend and data: the v2 API (word catalog, scoring, instructions), authentication and account deletion, Supabase persistence with row-level security, the companion's word management, and the Wav2Vec2 and LLM-based instruction integration." },
          { kind: 'diagram', caption: "Simplified view of the current version.",
            alt: "Diagram of the current Rekan Wicara system. The phone app records video and sound and sends them to the FastAPI server, which runs FFmpeg, then MediaPipe, Parselmouth, and Wav2Vec2, then threshold rules. The statuses and hint go back to the phone. The FastAPI server is connected to Supabase for authentication, database, and storage.",
            nodes: [{ name: "Phone app (records video and sound)" }, { name: "FastAPI server (FFmpeg, then MediaPipe, Parselmouth, and Wav2Vec2, then threshold rules)", branch: "Supabase (auth, database, storage)" }, { name: "Statuses and hint back to the phone" }] },
        ] },
      { id: 'what-we-know', title: "What we know and what we don't", body: "We evaluated the rule-based scoring on 81 clips from three team members. Lips closed was detected correctly in 56 of 60 clips (93%), and voice while the lips were closed in 43 of 50 (86%). Vowel recognition reached 19 of 23 (83%), below our 85% target. These numbers come from hearing adults in one room, so they say little about the people the app is for. We have not tested it with Deaf speakers, children, or Android cameras, and a speech therapist has not reviewed the hints. Rekan Wicara is a practice aid, not a diagnosis or a replacement for a therapist." },
    ] },
  },
  {
    slug: 'dcf-2026', title: 'Diponegoro Chemistry Fair (DCF) 2026', status: 'published', year: 2026, yearLabel: '2025–2026', featuredOrder: 4,
    type: 'Event platform · project management and development', role: 'Project Manager / Lead Developer',
    technologies: ['Next.js', 'Supabase', 'PostgreSQL', 'Docker', 'Nginx', 'Moodle', 'k6', 'Nodemailer', 'Framer Motion'],
    repository: 'https://github.com/StevenJ0/dcfundip2026', live: 'https://dcfundip2026.my.id',
    summary: 'The registration and exam platform for a national chemistry competition run by the student association of Diponegoro University. I led the project as Project Manager and lead developer: a registration portal with document upload, committee verification, and automatic emails, plus a separate Moodle-based computer test that I containerized with Docker and load-tested with k6 for about 250 expected participants.',
    caseStudy: { sections: [
      { id: 'problem', title: 'The problem', body: "Diponegoro Chemistry Fair is a national chemistry competition run by the Chemistry Student Association of Diponegoro University. In 2025 it was my first project with a real stakeholder, and I built the registration website. It worked, but looking back, my database schema, state management, and overall design were not production-ready. In 2026 I returned as Project Manager with more responsibility, for two websites: registration and examination." },
      { id: 'what-it-does', title: 'What it does', blocks: [{ kind: 'list', items: [
        "Registration: participants sign up, register for the Olympiad or the paper competition, upload their documents (payment proof, social-media proof, full paper), and follow the status of their registration.",
        "If the committee rejects a registration, the upload form opens again so the participant can resubmit.",
        "An admin dashboard lets the committee review each registration and its documents, then mark it verified or rejected. The participant receives an email automatically.",
        "Examination: a separate computer-based test site on Moodle, prepared for about 250 participants.",
      ] }] },
      { id: 'architecture', title: 'Architecture',
        body: "The registration site uses Next.js with the App Router and Supabase for the database, storage, and server-side authentication, plus Nodemailer for the automatic emails. The examination site is a different system. I ran Moodle, Nginx, and PostgreSQL in Docker containers, and I used k6 to simulate the expected 250 participants before the exam.",
        blocks: [{ kind: 'diagram', caption: "Simplified view of the current version.",
          alt: "Diagram of the two DCF 2026 websites. The participant uses the registration site, built with Next.js, Supabase, and email. The participant also takes the exam on a separate exam site, which runs Nginx, Moodle, and PostgreSQL in Docker and was load-tested with k6.",
          nodes: [{ name: "Participant", branch: "Exam site (Nginx, Moodle, PostgreSQL in Docker, load-tested with k6)" }, { name: "Registration site (Next.js, Supabase, email)" }] }] },
      { id: 'what-i-changed', title: 'What I changed in a year', body: "The year before, the examination system struggled when more than 250 participants tried to open it at once. That told me what to prepare for: I planned for a larger load than I expected, then tested it before exam day rather than hoping it would hold. On the registration site, I paid attention to schema design, state, and failure cases, instead of only checking whether each feature worked. Growing as a developer is not always about learning another technology. Sometimes it is about looking back at something you built and knowing what you would do differently." },
    ] },
    highlights: [
      'Engineered a high-performance registration portal with Next.js and Supabase, with Framer Motion micro-interactions and Nodemailer email workflows.',
      'Architected a scalable computer-based test by containerizing Moodle, Nginx, and PostgreSQL with Docker, and validated it with k6 load tests for the expected 250 participants.',
    ],
  },
  {
    slug: 'ftth-monitoring-dashboard', title: 'FTTH Monitoring Dashboard', status: 'published', year: 2026, featuredOrder: 5,
    type: 'Internship project', role: 'Full-stack developer',
    technologies: ['Next.js', 'Prisma', 'PostgreSQL', 'Recharts', 'Telegram Bot API', 'Vercel'],
    repository: 'https://github.com/StevenJ0/dashboard-ftth', live: 'https://dashboard-ftth.vercel.app',
    summary: 'A web dashboard and Telegram bot that digitizes tracking of FTTH project documents (PR, PO) and field progress for Telkom Regional 4. Field workers can query the system from Telegram, protected by database-driven phone-number authentication.',
    caseStudy: { sections: [
      { id: 'problem', title: 'The problem', body: "On my first day as an intern at Telkom Regional 4, nobody gave me a roadmap, but I noticed a problem: the field divisions tracked their FTTH project documents and progress in a restricted Google-based system that was hard to use on the move. Instead of waiting for a task, I talked to my mentor, got his approval, and we decided to build something better." },
      { id: 'what-it-does', title: 'What it does', blocks: [{ kind: 'list', items: [
        "A web dashboard for FTTH projects: create, edit, and delete projects (WBS) and their items, with charts of field progress and filters by period or status.",
        "Bulk import of thousands of project items from CSV or Excel.",
        "A Telegram bot: after you link your account with your registered phone number, you can look up a project from the chat and get its vendor, regional office, progress, and field status.",
        "Anyone whose Telegram account is not verified is refused.",
      ] }] },
      { id: 'architecture', title: 'Architecture',
        body: "The app is built with Next.js 16 (App Router) and React 19, with Prisma and PostgreSQL for data. The database has nine tables: a project table and its items, users, and dimension tables for regions, branches, vendors, programs, locations, and plants. Sessions use signed JWT cookies, and the middleware redirects anyone without a valid session away from the dashboard. Passwords are hashed with bcrypt. The Telegram bot runs as a webhook route inside the same application, and the whole system is deployed on Vercel. Because many users are on slow connections, the interface handles errors defensively so a failed request never leaves them guessing.",
        blocks: [{ kind: 'diagram', caption: "Simplified view of the current version.",
          alt: "Diagram of the FTTH monitoring dashboard. Web and Telegram users reach one Next.js app, which contains the middleware, pages, API routes, and the Telegram webhook. The app reads and writes PostgreSQL through Prisma.",
          nodes: [{ name: "Web and Telegram users" }, { name: "Next.js app (middleware, pages, API routes, Telegram webhook)" }, { name: "PostgreSQL via Prisma" }] }] },
      { id: 'why-a-bot', title: 'Why a bot, not just a website', body: "I first thought the answer was a better web dashboard. Then I watched how field workers actually work: they are constantly on the move, and they already use Telegram. Asking them to open a browser, log in, and look up a project would add one more step to their day. So I added a Telegram bot with phone-number verification, so they could get what they needed inside an app they already had open. That changed how I think about building software. A good product needs good features, but it also has to fit the way its users already work." },
    ] },
    highlights: [
      'Architected and deployed an FTTH monitoring dashboard from scratch, a project-tracking tool for field divisions. Implemented defensive UX design and robust error handling to cope with slow client networks and keep tasks simple for non-technical workers.',
      'Secured internal corporate data access by engineering a Telegram bot integration with a strict, database-driven phone-number authentication system so that only authorized staff can access internal data.',
    ],
  },
  {
    slug: 'chatbot-kkn-undip', title: 'Chatbot KKN UNDIP', status: 'published', year: 2026, featuredOrder: 6, stage: 'in-progress',
    type: 'Community-service project', role: 'Developer',
    summary: 'A chatbot that lets students ask questions about UNDIP’s community service (KKN) program. It is built around retrieval-augmented generation (RAG), an LLM router, and a circuit breaker, and answers from the official SOP and FAQ provided by KKN UNDIP. Developed under the guidance of my supervising lecturer, the Deputy Head of P2KKN.',
  },
];
