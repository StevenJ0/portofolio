# Konten Web Portofolio — selaras dengan CV

Dec 8, 2026 · Sumber utama: CV Steven (tidak diubah), lalu kode di GitHub dan PDF portofolio. Bahasa situs: Inggris.

**Cara membaca:** teks tanpa tanda = langsung dari CV atau terverifikasi di kode. **\[VERIFY\]** = ada di CV tetapi tidak ketemu di repo publik; putuskan sendiri apakah dipakai. **\[ISI\]** = informasi yang belum ada. **\[BUKAN DARI CV\]** = dari kode/PDF, belum ada di CV.

## 1. Profil dan kontak

- Nama: Steven Jonathan Sihombing
- Lokasi: Semarang, Central Java, Indonesia
- Pendidikan: Bachelor of Computer Science (Informatics), Diponegoro University, 2023 – present. GPA 3.70 (ditampilkan di About, satu baris kecil)
- Email: stevenjonathanalfredo785@gmail.com
- LinkedIn: linkedin.com/in/steven-sihombing
- GitHub: github.com/StevenJ0
- Nomor telepon: tidak ditampilkan di situs
- Bahasa: Indonesian (native), English (professional working proficiency)

## 2. Hero dan ringkasan (dipakai di Home dan About)

Lead (dari CV Summary): Informatics student at Diponegoro University with a strong interest in software engineering and backend development. I build RESTful APIs and scalable backend systems with Golang, Node.js, PostgreSQL, Redis, and Docker, with hands-on experience in database design, caching, and test-driven development. I am now expanding into AI-powered software through retrieval-augmented generation (RAG) and LLM integration, with a strong interest in building reliable and impactful software.

Lokasi: Based in Semarang, Indonesia.

## 3. Experience (2 entri)

### Telkom Regional 4 — Full Stack Developer Intern

Periode: January 2026 – February 2026 · Semarang, Indonesia

- Problem: Field divisions tracked project progress in a restricted, Google-based system that was inconvenient to use on the move. \[dari PDF\]
- Solution: Architected and deployed an FTTH monitoring dashboard from scratch, a project-tracking tool for field divisions. Implemented defensive UX design and robust error handling to cope with slow client networks and keep tasks simple for non-technical workers.
- Solution (2): Secured internal corporate data access by engineering a Telegram bot integration with a strict, database-driven phone-number authentication system so that only authorized staff can access internal data.
- Lesson \[dari PDF\]: Field workers were constantly on the move and already used Telegram, so the system had to adapt to their workflow instead of asking them to open yet another website.
- Catatan: hasil adopsi sistem sengaja tidak ditulis; hanya tujuan dan solusinya.

### DBS Foundation Coding Camp — Full-Stack Web Developer

Periode: February 2026 – July 2026 · Remote

- Selected as 1 of 3,000 participants from more than 67,000 national applicants (about 4.4% acceptance rate). Catatan: 3.000 / 67.000 = 4,48%, jadi lebih tepat "about 4.5%" atau cukup tulis "1 of 3,000 from 67,000+".
- Invested 943+ hours across modern frontend (React, Vite, Zustand), scalable backend (Node.js, Express, RESTful APIs), databases (PostgreSQL/Supabase), Redis caching, and AWS cloud.
- Co-developed InvestSense AI in a cross-functional team, using SOLID principles to design REST APIs and microservices, with background processing and Redis caching for reliability.
- Reflection \[dari PDF\]: The program pushed me to question whether my code was efficient and well structured, not just whether it worked.

## 4. Selected work (6 proyek)

Urutan dan penanda yang diusulkan: WalletX = featured (CV memuatnya di urutan pertama). Chatbot KKN UNDIP = in-progress.

### 4.1 WalletX

- Slug: walletx · Year: 2026 · Type: Team project · backend engineering · Role: Backend developer
- Stack (versi sekarang, mengikuti artikel): Go, Gin, PostgreSQL (Supabase), sqlc, pgvector, Gemini API. Redis, Telegram Bot API, dan IMAP hanya dipakai di versi pertama (disebut di artikel, bukan di stack).
- Repo: github.com/asyersamuel/walletx-be (cabang core/script)
- Summary: A personal finance assistant that records expenses from receipt photos and bank notification emails instead of manual forms. The Go backend uses Gemini to extract transactions and to answer questions about a user's own spending through retrieval over pgvector embeddings, and is built test-first.
- Dua tahap (sesuai artikel, tanpa klaim hasil): versi pertama, Feb–Mei 2026 (email bank lewat IMAP, parser regex dan Gemini, bot Telegram, ringkasan di Redis); rewrite dari September (Google sign-in dengan JWT, kategori buatan pengguna, unggah struk dengan ekstraksi Gemini, pencarian semantik dengan pgvector, chat tentang pengeluaran sendiri).
- Highlights (dari CV):
  - Built a production-ready backend in Golang using layered architecture (Handler-Service-Repository) and test-driven development. \[layered + TDD terverifikasi di repo\]
  - Improved data safety with type-safe SQL, transaction locking, and Common Table Expressions (CTEs) to keep data consistent during concurrent requests. \[sesuai CV; implementasinya ada di repo privat\]
  - Built a secure AI-powered RAG pipeline with Gemini AI for automatic transaction extraction and semantic search, with strict per-user data isolation. \[sesuai CV; parser Gemini terlihat di repo publik, RAG ada di repo privat\]
  - Improved API security with DTOs and custom validation to prevent mass assignment and hide sensitive database errors. \[DTO terverifikasi di repo\]

### 4.2 InvestSense AI

- Slug: investsense-ai · Year: 2026 · Type: Team capstone project (DBS Coding Camp) · Role: Backend developer
- Stack: Node.js (Express), Python (FastAPI), PostgreSQL (Supabase), Redis, Yahoo Finance API, GNews API, Vercel, Hugging Face Spaces
- Repo: github.com/StevenJ0/investsense-be · Frontend tim: github.com/ricoaldy-e/investsense-ai
- Summary: An anti-FOMO stock mentoring platform for beginner Indonesian investors. My Node.js backend orchestrates Supabase data, a Redis context cache, and two Python FastAPI services (AI and data science) that power chat, RSI indicators, and news sentiment for IDX stocks.
- Highlights (dari CV):
  - Architected scalable REST APIs in Node.js with Clean Architecture and a multi-tier Redis cache with namespaced keys for stock quotes, RSI indicators, and chatbot context, with fail-open error handling so cache outages degrade gracefully. \[terverifikasi di kode\]
  - Built an automated daily pipeline: Yahoo Finance OHLCV ingestion, RSI-14 calculation through a Python microservice, and AI news sentiment for watchlisted IDX stocks, with Supabase upserts to avoid duplicate records. \[RSI, sentimen, upsert terverifikasi\]
- Cerita untuk artikel \[dari PDF\]: ketika Yahoo Finance memblokir IP backend, kamu membuat local ingestion pipeline yang mengambil data pasar dan mendorongnya ke Supabase.

### 4.3 Rekan Wicara \[BUKAN DARI CV\]

- Slug: rekan-wicara · Year: 2026 · Type: Team competition project · Role: Backend and data
- Stack: FastAPI, Supabase, Wav2Vec2, React Native / Expo (team)
- Repo: github.com/ricoaldy-e/rekanwicara
- Summary: A mobile app built for a 2026 competition, giving Deaf and hard-of-hearing people who choose to practice speaking a way to train their pronunciation. It replaces audio feedback with visual indicators for lip shape and voice. I built the v2 API, authentication, Supabase persistence with row-level security, custom practice words, and the Wav2Vec2 and LLM-based instruction integration.
- Nama lomba, penyelenggara, dan hasil: sengaja tidak ditampilkan

### 4.4 Diponegoro Chemistry Fair (DCF) 2026

- Slug: dcf-2026 · Year: 2025–2026 · Type: Event platform · project management and development · Role: Project Manager / Lead Developer
- Stack: Next.js, Supabase, PostgreSQL, Docker, Nginx, Moodle, k6, Nodemailer, Framer Motion
- Repo: github.com/StevenJ0/dcfundip2026 · Live: dcfundip2026.my.id
- Summary: The registration and exam platform for a national chemistry competition run by the student association of Diponegoro University. I led the project as Project Manager and lead developer: a registration portal with document upload, committee verification, and automatic emails, plus a separate Moodle-based computer test that I containerized with Docker and load-tested with k6 for about 250 expected participants.
- Highlights (dari CV):
  - Engineered a high-performance registration portal with Next.js and Supabase, with Framer Motion micro-interactions and Nodemailer email workflows. \[terverifikasi\]
  - Architected a scalable computer-based test by containerizing Moodle, Nginx, and PostgreSQL with Docker, and validated it with k6 load tests for the expected 250 participants. \[terkonfirmasi: Moodle, Docker, k6; 250 adalah perkiraan jumlah peserta ujian\]
- Ada MoU dengan penyelenggara sebagai bukti.

### 4.5 FTTH Monitoring Dashboard

- Slug: ftth-monitoring-dashboard · Year: 2026 · Type: Internship project · Role: Full-stack developer
- Stack: Next.js, Prisma, PostgreSQL, Recharts, Telegram Bot API, Vercel
- Repo: github.com/StevenJ0/dashboard-ftth · Live: dashboard-ftth.vercel.app
- Summary: A web dashboard and Telegram bot that digitizes tracking of FTTH project documents (PR, PO) and field progress for Telkom Regional 4. Field workers can query the system from Telegram, protected by database-driven phone-number authentication.
- Highlights: sama dengan dua bullet Telkom di bagian Experience.

### 4.6 Chatbot KKN UNDIP (in progress)

- Slug: chatbot-kkn-undip · Year: 2026 · Type: Community-service project · Role: Developer
- Stage: in-progress. Tidak ada tautan repo.
- Summary: A chatbot that lets students ask questions about UNDIP's community service (KKN) program. It is built around retrieval-augmented generation (RAG), an LLM router, and a circuit breaker, and answers from the official SOP and FAQ provided by KKN UNDIP. Developed under the guidance of my supervising lecturer, the Deputy Head of P2KKN. In progress.

## 5. About

- Judul dan lead: pakai ringkasan di bagian 2.
- Bab kepemimpinan \[BUKAN DARI CV, dari PDF-mu\]: Chairman of Informatics Care (I-CARE) in 2024 and KKN Team Leader in 2026. I led teams that worked directly with village officials and residents in Semarang, which taught me to listen before building, to mediate disagreements, and to set clear priorities.
- Foto: gunakan hanya foto tim. Jangan publikasikan foto wajah anak-anak.
- Klaim About lama (INFO HMIF, KKN Klewor, agentic AI, sepak bola) tidak ada di CV maupun PDF dan sengaja tidak dipakai di sini. Tambahkan hanya setelah kamu verifikasi.

## 6. Skills (dikelompokkan seperti CV)

- Tools: Git, GitHub, Docker, Figma, VS Code, Postman, Vercel
- Technical: React.js, Next.js, TypeScript, Golang, Flutter, Node.js, PostgreSQL (Supabase), Redis, Tailwind CSS, RESTful API design, Clean Architecture, SOLID principles, responsive web design
- Tambahan yang sebaiknya dimasukkan (ada di proyek, belum di CV): Python (FastAPI), Gemini API, Telegram Bot API
- Soft skills: problem solving, cross-functional communication, stakeholder collaboration, Agile/Scrum, analytical thinking

## 7. Now (draft, disembunyikan sampai diisi)

Usulan: Building WalletX and exploring RAG and LLM integration. \[ISI atau biarkan draft\]

## 8. Daftar yang masih kosong

1. Rekan Wicara: selesai (lomba, penyelenggara, dan hasil sengaja tidak ditampilkan)
2. Chatbot KKN: tujuan dan teknologi sudah ada; progres dan hasil ditambah nanti
3. WalletX: sesuai CV; siapkan penjelasan RAG, locking, CTE, dan tes race condition kalau ditanya
4. DCF: terkonfirmasi (Docker, k6, perkiraan 250 peserta)
5. Keputusan: GPA 3.70 ditampilkan di About; hasil adopsi FTTH tidak ditulis
