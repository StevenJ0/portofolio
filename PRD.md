# PRD — Personal Engineering Portfolio

**Owner:** Steven Jonathan Sihombing  
**Version:** 1.0 — implementation baseline  
**Date:** 2026-12-02  
**Status:** Arah produk dan desain disepakati; final design audit dan validasi konten masih diperlukan.  
**Companion documents:** [AGENTS.md](AGENTS.md) · [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)

## 1. Product vision

Bangun personal website software engineer yang memperlihatkan siapa Steven, apa yang ia bangun, bagaimana ia menyelesaikan masalah, dan bagaimana ia berkembang. Portfolio bukan CV yang dipindahkan ke website, product gallery, creative agency, atau SaaS landing page.

**Positioning:** backend-focused software engineer dengan pengalaman full-stack dan ketertarikan pada applied AI. Website harus jujur mengenai tahap karier: final-year Informatics student, bukan senior engineer yang diklaim tanpa bukti.

Prinsip konten: **What I build (Projects), what I contribute (Experience), who I am (About).** The Living Workspace memberi identitas visual personal, bukan menggantikan substansi engineering.

### Goals

- Dalam kunjungan singkat, recruiter memahami identitas, spesialisasi, pengalaman, proyek unggulan, serta cara menghubungi pemilik.
- Technical interviewer dapat membaca engineering case study yang menjelaskan problem, kontribusi, arsitektur, hambatan, keputusan, trade-off, dan hasil yang dapat dibuktikan.
- Pengunjung dapat memahami personal identity melalui tulisan yang natural, tanpa foto pribadi.
- Website responsive, cepat, aksesibel, mudah diperbarui melalui file konten, dan setia kepada desain V3 yang telah disepakati.

### Non-goals (v1)

Tidak ada autentikasi, backend API bisnis, database, CMS, admin dashboard, komentar, newsletter, analytics tracking pihak ketiga, chatbot, search/filter/pagination proyek, halaman Experience atau artikel Experience, halaman Now tersendiri, maupun redesign V4. Dark mode, blog terpisah, dan fitur lain bukan scope kecuali owner menyetujui. Tidak perlu membuat replika Juan, Sulhan, atau Emilia.

## 2. Source of truth dan status handoff

- **Product requirements:** PRD ini dan keputusan owner yang lebih baru.
- **Visual requirements:** frame aktif V3 pada Figma. Jangan menggunakan V1, V2, exploration, archived section, atau salinan prototype lama sebagai baseline.
- **Content truth:** repository proyek, dokumen asli, CV yang diberikan owner, dan konfirmasi owner. Copy dari Figma dapat berupa draft.
- **Engineering workflow:** AGENTS.md dan IMPLEMENTATION_PLAN.md.
- Website lama: https://steven-jonathan.vercel.app/ — sumber pembanding/konten setelah diverifikasi, bukan target desain.
- Figma: https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN — Personal Portfolio — Redesign 2026, workspace EDU FREE.

### Frame index (inspeksi struktur read-only 2026-12-02)

| Surface | Desktop | Mobile |
|---|---|---|
| Homepage aktif | [26:89](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-89) | [27:89](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-89) |
| Selected Projects | [42:320](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=42-320) | [42:485](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=42-485) |
| Projects archive | [43:90](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=43-90) | [43:177](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=43-177) |
| WalletX article template | [45:94](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=45-94) | [45:218](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=45-218) |
| Experience list | [26:207](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-207) | [27:198](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-198) |
| Telkom overlay | [104:138](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-138) | [104:256](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-256) |
| DBS overlay | [104:166](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-166) | [104:287](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-287) |
| About homepage | [26:228](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-228) | [27:217](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-217) |
| About page | [81:90](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=81-90) | [81:151](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=81-151) |
| Now | [80:151](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=80-151) | [80:198](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=80-198) |

Foundations page: [22:92](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=22-92); article components: [42:89](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=42-89). Prioritize actual active frames when foundations still contain older specimens. The V3 Projects Prototype page contains duplicates; do not implement from it.

Inspeksi terakhir mengonfirmasi frame aktif desktop/mobile, About page, dan empat overlay Experience tersedia. Ini **bukan** sertifikasi visual final. Project Detail WalletX memiliki frame artikel lengkap; sejumlah detail lain masih `CONTENT PENDING`. Jangan menganggap semua artikel, klaim, link, dan aset siap produksi. Nilai font, warna, ukuran, grid, serta final copy harus diekstrak ulang dari frame terbaru sebelum coding. Tidak ada perubahan Figma dalam penyusunan dokumen ini.

### Design references (inspiration only)

Juan Martinez (https://juanrmb.pages.dev/) — engineering storytelling dan list; Sulhan Fuadi (https://www.sulhanfuadi.com/) — personal identity dan content organization; Emilia Psacharopoulos (https://emiliapsacharopoulos.github.io/) — interaksi detail experience. Referensi tidak memberi izin menyalin layout, tipografi, styling, animasi, maupun copy. Gunakan identitas sendiri.

## 3. Users dan key journeys

| Persona | Kebutuhan | Jalur utama |
|---|---|---|
| Recruiter/HR | Memahami profil, pengalaman, CV, kontak | Home → Experience modal / résumé / contact |
| Engineering manager | Menilai cara berpikir, kontribusi, kualitas teknis | Home → selected project → article |
| Developer/rekan | Menjelajahi proyek dan perjalanan personal | Projects → article → related links / About |
| Owner | Memperbarui profil dan artikel tanpa mengubah layout | File konten lokal → validasi → build |

## 4. Information architecture

| Route | Purpose | Required |
|---|---|---|
| `/` | Homepage dengan personal introduction dan curated content | Ya |
| `/projects` | Arsip seluruh proyek yang telah dipublikasikan | Ya |
| `/projects/[slug]` | Engineering article untuk proyek yang telah dipublikasikan | Ya |
| `/about` | Personal narrative lebih lengkap | Ya |
| `#experience` | Anchor pada homepage, jika diperlukan navigasi | Ya sebagai target section, bukan route |

Résumé adalah link ke CV yang valid, bukan kewajiban route baru. GitHub, LinkedIn, email, dan live demo hanya tampil jika tujuan valid. Now tetap section homepage; Experience tetap modal di homepage. Pertahankan urutan section aktif Figma desktop/mobile, termasuk quick professional context desktop jika memang dipakai di baseline. Jangan menambahkan navigasi yang tidak ada di desain selain koreksi fungsional yang disetujui.

### User flows

1. Home → klik salah satu dari empat selected projects → detail langsung; Home → View all projects → archive → detail.
2. Detail → back to Projects; previous/next hanya jika artikel tujuan published dan desain mendukungnya.
3. Home → klik experience → modal; tutup → kembali ke posisi scroll dan fokus sebelumnya. Related project bila published → detail.
4. Home → More about me → About. Navigasi global memungkinkan kembali ke Home dan Projects.
5. Unknown slug → halaman not found yang dapat dinavigasi kembali, bukan error kosong.

## 5. Functional requirements

Priority: P0 = required untuk v1; P1 = enhancement dalam scope setelah baseline stabil. Acceptance criteria detail ada di implementation plan.

| ID | Priority | Requirement |
|---|---|---|
| FR-01 | P0 | Shared header, navigation, footer, accessible links dan responsive layout mengikuti V3. |
| FR-02 | P0 | Hero memperkenalkan identitas profesional secara jelas, dengan CTA/link sesuai Figma dan visual The Living Workspace. |
| FR-03 | P0 | Homepage menampilkan empat selected projects setelah konten siap, text-based single-column, nama + deskripsi singkat + metadata sesuai Figma; klik langsung ke artikel. |
| FR-04 | P0 | Projects archive text-based, single-column, seluruh proyek publik, grouping tahun yang terverifikasi; tanpa thumbnail, card, search/filter/pagination. |
| FR-05 | P0 | Satu reusable engineering article template, dynamic slug route, title/subtitle, metadata relevan, navigasi kembali dan visual teknis. |
| FR-06 | P0 | Experience homepage menampilkan Telkom Indonesia dan DBS Foundation Coding Camp dengan nama, role, periode, dan affordance untuk membuka modal. |
| FR-07 | P0 | Editorial modal reusable untuk setiap experience: header + Problem → Solution → Outcome; link proyek terkait opsional. Tidak ada halaman Experience. |
| FR-08 | P0 | About homepage Personal Editorial tanpa foto: statement kiri, narasi kanan pada desktop; stacked mobile; link More about me. |
| FR-09 | P0 | About page berupa narasi first-person, typography-driven, tanpa foto/portrait/avatar/ilustrasi manusia, bukan CV panjang. |
| FR-10 | P0 | Now berupa section terpisah dan ringkas; informasi aktual dan mudah diperbarui. Tidak ada `/now` untuk v1. |
| FR-11 | P0 | Contact, résumé, GitHub, LinkedIn, serta links internal/eksternal valid; tidak ada CTA mati atau palsu. |
| FR-12 | P0 | Local content architecture yang typed, status draft/published, metadata SEO dan aksesibilitas. |
| FR-13 | P0 | Living Workspace static fallback asli/berlisensi, layout stabil dan website tetap lengkap tanpa animasi. |
| FR-14 | P1 | Animated Living Workspace loop sesuai art direction dengan kontrol pause dan reduced motion. Pengerjaan terpisah; lihat §8. |

### 5.1 Homepage and navigation

- Hierarki hero harus mengutamakan nama, profesi, dan introduction yang jelas; hindari tagline agency. Visual 3D memperkuat identitas, tidak mendominasi atau menghalangi link.
- Link selected projects menggunakan label yang jelas dan click target sesuai desain; jangan membuat link nested atau bergantung pada hover saja.
- Experience ada sebelum About seperti frame aktif; Now terpisah dari About. Tidak boleh mengembalikan layout biodata tiga kolom.
- Contact/footer mengikuti desain terbaru. Gunakan detail publik yang diverifikasi; tidak mempublikasikan alamat rumah/nomor telepon pribadi tanpa persetujuan.

### 5.2 Projects list and archive

Selected awal sesuai hasil diskusi: Chatbot KKN UNDIP, WalletX, FTTH Monitoring Dashboard, InvestSense AI. Urutan final mengikuti frame aktif dan konfirmasi owner. Gunakan shared list-entry component dan satu sumber data. List hanya teks, tanpa gambar, logo produk, cards, shadow, badges berlebihan, atau grid. Jangan memaksakan numbering/arrow/divider jika tidak ada pada desain final. Metadata tahun opsional sesuai frame dan ketersediaan data; jangan menebak tahun.

Archive dapat mencakup Rekan Wicara, WarnaAjar, Diponegoro Chemistry Fair 2025/2026 (pastikan memang dua pengalaman/proyek berbeda), dan proyek lain yang terverifikasi. Group by year sesuai archive design; apabila tahun belum terverifikasi, tahan publikasi atau konfirmasi, jangan mengarang. Selected list hanya berisi artikel published pada produksi. Target final tetap empat proyek unggulan; jika belum cukup, preview boleh menggunakan draft berlabel dan rilis final menunggu konten wajib.

### 5.3 Project article

Artikel engineering, bukan laporan skripsi atau landing page produk. Judul proyek jelas; subtitle dapat menggambarkan problem yang menarik. Struktur fleksibel berdasarkan cerita aktual:

- Context/problem, alasan membangun, scope dan kontribusi pribadi vs tim.
- Solution, arsitektur, keputusan/trade-off, hambatan yang benar-benar dihadapi, implementasi yang menarik.
- Testing/results yang memiliki evidence, keterbatasan, lessons learned.
- Link repo/demo jika valid dan diizinkan, serta navigasi artikel.

Dukung heading, paragraph, link, list, figure + caption + alt, image gallery bila diperlukan, architecture/sequence diagram, accessible table, code block dengan horizontal overflow yang terlokalisasi, callout, quote, dan optional table of contents untuk artikel panjang. Gambar diperbolehkan **di artikel**, bukan list. Gunakan screenshot produk asli, diagram berdasarkan implementasi, dokumentasi dengan izin; placeholder hanya preview. Jangan memaksakan semua section atau visual pada setiap artikel. Jangan menyertakan data internal Telkom, user data, secret, atau kode yang tidak boleh dipublikasikan.

WalletX adalah template desain pertama, bukan bukti bahwa semua detail implementasinya benar. Untuk topik idempotency, transactions, caching, AI extraction, failure handling, cocokkan dengan kode dan pengujian. Jika sesuatu baru direncanakan, label sebagai planned/limitation atau hilangkan. Chatbot KKN, FTTH, InvestSense, dan lainnya wajib melalui proses validasi yang sama.

### 5.4 Experience and modal

Experience entries menonjolkan organization, role, period, dan bila relevan type (internship vs technical training). Baseline Telkom Indonesia — Full Stack Developer Intern, Jan–Feb 2026; DBS Foundation Coding Camp — Full-Stack Web Development, Feb–Jul 2026. Informasi tersebut muncul dalam desain terdahulu dan harus dicocokkan dengan CV/konfirmasi owner sebelum rilis. DBS adalah training, bukan employment.

Modal hanya memiliki:

1. Header: organization, role, period, close.
2. **Problem** — konteks atau tantangan nyata.
3. **Solution** — tindakan/kontribusi pribadi yang dilakukan.
4. **Outcome** — hasil atau pembelajaran terverifikasi.
5. Satu optional related-project text link bila artikel published.

Untuk training, gunakan label Challenge → My approach → What I learned jika lebih natural; struktur visual sama. Target ringkas 100–150 kata total atau lebih pendek. Tidak ada Overview/Skills/Certificates terpisah, foto, nested cards, CTA besar, fake metrics. Modal tidak menggandakan technical deep dive; link ke artikel proyek. Desktop overlay editorial; mobile mengikuti overlay frame (full/near-full screen sesuai Figma). Close melalui tombol, Escape, backdrop jika tersedia; internal scroll saat perlu, focus trap/restore, background inert dan scroll lock; link navigasi menutup modal. Tidak ada ketergantungan pada mouse atau motion.

### 5.5 About and Now

Personal Editorial (konsep B): asymmetrical two-column desktop; personal statement sebagai visual anchor dan 2–3 paragraf first-person di sisi lain; single column mobile. Tidak ada foto pemilik maupun avatar/ilustrasi pengganti. Hindari headline terlalu puitis/agency. Contoh “Curious by nature. An engineer by choice.” hanya contoh; gunakan copy terbaru yang disetujui. About page lebih mendalam: perjalanan, cara berpikir, ketertarikan di luar coding (mis. football analytics), hal yang sedang dieksplorasi. Jangan mengarang minat, filosofi, pengalaman, atau cerita pribadi. Now terpisah dengan aktivitas aktual; jangan hardcode status yang mudah kedaluwarsa tanpa mekanisme update sederhana. Bahasa antarmuka dan artikel utama: English, dengan copy final ditinjau owner.

## 6. Visual and accessibility requirements

- Warm Editorial: warm off-white, charcoal, muted olive, restrained borders, purposeful whitespace. Nilai aktual berasal dari Figma aktif, bukan hex/font usulan lama.
- Typography mengikuti refinement terbaru; verifikasi family, weight, size, line height, tracking, font license dan fallback. Jangan mengganti global font dengan pilihan agent tanpa persetujuan.
- Design tokens semantic (background, foreground, muted, accent, line, surface, focus), spacing, type scale, reading width, container max width. Implementasi fluid pada lebar antara frame 390/1440, bukan fixed pixel canvas.
- No AI slop: generic SaaS cards, bento, gradient text, glass, excessive radius/shadow, random icons, decorative badges, oversized empty spaces, artificial marketing headlines, over-animated interactions. Gunakan custom styling, bukan default component-library skin.
- Target WCAG 2.2 AA: contrast minimum 4.5:1 untuk teks normal, 3:1 untuk teks besar dan UI yang relevan; keyboard, visible focus, logical tab order, semantic landmarks, headings, accessible modal, alt/caption yang bermakna, tap target memadai (target 44px jika memungkinkan). Jangan hanya mengandalkan warna.
- Test 320, 390, 768, 1024, 1440px; zoom 200%; tidak ada overflow global, overlap atau clipped copy. Code/table boleh scroll dalam region sendiri.

## 7. Technical architecture (proposed, pending repo audit)

Next.js App Router + TypeScript strict; Tailwind CSS atau styling existing yang sesuai; local MDX content, typed metadata, server/static rendering by default; isolated client components untuk modal/menu/video control. Accessible dialog primitive (Radix UI jika kompatibel) dengan custom design. No API/database/CMS required. Vitest + Playwright direkomendasikan, gunakan setup existing jika setara. Deployment target Vercel; tanpa perubahan production sebelum izin. Jangan mengunci versi library sebelum memeriksa package manifest dan dokumentasi resmi yang cocok.

Content schema minimal: Project {slug, title, description, year, featured, featuredOrder?, status, role?, subtitle?, links?, updatedAt?}; Experience {id, organization, role, period, type, problem, solution, outcome, labels?, relatedProjectSlug?}; Now {updatedAt?, entries}. Schema runtime validation pada build; gunakan tipe dan struktur yang cocok dengan repo. Artikel MDX berada pada file lokal terpercaya; no remote/untrusted MDX execution. Satu sumber data untuk list, detail, links, metadata. Draft excluded dari production navigation, routes, sitemap. No duplicate slug, invalid related links, or broken asset paths.

## 8. The Living Workspace — separate module

Art direction disepakati: miniature faceless/stylized engineer, monochromatic ivory matte clay, retro/compact desk-computer-keyboard-chair, books, coffee station, warm soft daylight/contact shadow, fixed isometric/orthographic camera. Integrasi natural ke hero, bukan visual game atau 3D fullscreen. Sequence approx 45s (timing dapat disesuaikan setelah POC): coding 0–20s; stretch/stand 20–24; walk to coffee 24–28; take/drink coffee 28–36; return 36–41; sit/code 41–45. Seamless start/end, no audio, stable camera and prop positions.

_As built (v6, Desember 2026):_ loop **24 s** (720 frame, 30 fps): mengetik ≈4 s, menoleh, bersandar/berpikir, berdiri, berjalan ke mesin kopi, mengisi dan menyeruput, kembali, duduk. Render 2× (2400×2000) diperkecil ke 1200×1000 (desktop) dan 720×600 (ponsel ≤ 767 px). Ukuran file: lihat catatan Living Workspace v6 di IMPLEMENTATION_PLAN.md. Angka 45 s di atas adalah target perencanaan awal. _v7:_ adegan diberi properti (lampu meja, buku catatan terbuka dengan pita merah, alas meja, sticky note, tanaman, nampan di lemari, karpet) tanpa mengubah kamera, rasio panggung, atau cerita; lihat catatan Living Workspace v7 di IMPLEMENTATION_PLAN.md.

Recommended production approach: R3F/Three.js for scene + character, Remotion for deterministic frame-based animation/render, exported optimized WebM/MP4, static poster; actual stack depends on POC and available rig/assets. Do not load rendering runtime or 3D engine on homepage merely to play a clip. Rendering offline/local build step, not per request. Provide user pause/play, respect prefers-reduced-motion (poster default), pause offscreen/hidden tab, lazy-load video separately from critical hero, graceful failure fallback. No network dependency for viewing poster. Only licensed/original assets. If 3D asset rig/render blocked, baseline still works with approved static scene; motion remains incomplete until accepted. Full target includes animation unless owner explicitly approves static-only launch.

## 9. Nonfunctional and release targets

- Performance targets, not measured results: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at p75 when field data available. Use mobile lab checks before release, record conditions; Lighthouse performance/accessibility ≥90 target, not substitute for manual a11y or field metrics. No fake scores.
- Optimize images, fonts, media; reserve aspect ratios; lazy load noncritical assets. Initial proposed video budget ≤3 MB at hero quality (measure, tune or obtain owner-approved trade-off). Avoid shipping WebGL runtime on base routes.
- SEO: per-page title/description, canonical, Open Graph where available, robots, sitemap published routes only, valid semantic content; no invented domain/assets. Preview deployments noindex where supported.
- Security/privacy: no secrets in client bundle, no arbitrary HTML/MDX from remote users, safe links, no collecting personal visitor data unless explicitly approved, assets licensed and redacted where needed.
- Maintainability: reusable components, typed validated data, deterministic build, pinned lockfile, documented content workflow, no gratuitous abstractions.
- Quality: typecheck, lint, unit/integration, build, E2E plus manual desktop/mobile, keyboard and screenshot comparison. See implementation plan.

## 10. Release scope and outstanding decisions

**Baseline readiness:** homepage, Projects archive + detail template, About, Experience overlays, contact links, static Living Workspace, responsive and accessible behavior. Build can proceed with explicitly labeled local draft data.

**Public v1 release gate:** four selected projects with factual published articles; all public routes and links work; verified experience Problem/Solution/Outcome; approved About/Now/identity/CV; genuine permitted assets; passed quality gates; Living Workspace animation accepted or static-only launch explicitly approved; production deployment explicitly authorized. Additional projects may ship later when verified (not as broken links or fabricated articles).

Outstanding before release: current repository/branch/package manager; actual Figma final token/asset extraction and visual sign-off; source evidence for project claims and modal copy; ownership/permission for screenshots/CV; correct production domain; font availability/license; animation rig and encoding feasibility; release authorization. These are dependencies, not claims of completed work. See implementation plan for sequence. No redesign or feature expansion unless owner requests it.
