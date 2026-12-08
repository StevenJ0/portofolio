# DESIGN.md — Personal Engineering Portfolio

**Owner:** Steven Jonathan Sihombing  
**Version:** 1.0 — V3 design handoff  
**Date:** 2026-12-02  
**Status:** Approved direction; measured Figma baseline; final implementation parity and content approval pending.  
**Companion documents:** [PRD.md](PRD.md) · [AGENTS.md](AGENTS.md) · [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)

## 1. Purpose and authority

Dokumen ini adalah visual implementation contract untuk coding agent. Terjemahkan Figma V3 yang sudah direvisi menjadi website responsive, bukan melakukan redesign. PRD mengatur kebutuhan produk; AGENTS mengatur perilaku agent; IMPLEMENTATION_PLAN mengatur urutan implementasi dan acceptance gates; DESIGN.md mengatur bahasa visual, komposisi, komponen, dan interaksi.

**Evidence levels:**
- **Observed (O):** ukuran, warna, font, nama layer, atau komposisi yang dibaca dari frame Figma aktif pada 2 Desember 2026. Nilai px adalah reference pada ukuran canvas, bukan kewajiban memakai fixed dimensions pada browser.
- **Agreed (A):** keputusan owner dan hasil diskusi yang dikunci dalam PRD; berlaku walaupun suatu state belum tergambar.
- **Proposed (P):** implementasi web, breakpoint, focus treatment atau token yang belum diukur dari Figma. Validasi selama Phase 0/1; jangan menyebutnya nilai Figma yang terverifikasi.

Jika DESIGN.md berbeda dari frame V3 aktif akibat perubahan desain terbaru, inspeksi frame tersebut dan catat perbedaan. Jangan menggunakan V1/V2, exploration, archived assets, stale prototype clones atau placeholder sebagai visual baseline. Jangan mengubah desain atau font global diam-diam. Jika ada konflik substansial, minta persetujuan owner. Tidak ada mutasi Figma dalam pembuatan dokumen ini.

## 2. Canonical Figma references

File: [Personal Portfolio — Redesign 2026](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN), workspace EDU FREE.

| Surface | Desktop 1440 | Mobile 390 |
|---|---|---|
| Homepage | [26:89](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-89) | [27:89](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-89) |
| Header | [26:90](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-90) | [27:90](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-90) |
| Hero | [26:105](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-105) | [27:104](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-104) |
| Selected projects heading | [26:133](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-133) | [27:129](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-129) |
| Selected projects list | [42:320](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=42-320) | [42:485](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=42-485) |
| Experience list | [26:207](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-207) | [27:198](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-198) |
| Telkom modal overlay | [104:138](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-138) | [104:256](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-256) |
| DBS modal overlay | [104:166](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-166) | [104:287](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=104-287) |
| About homepage | [26:228](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-228) | [27:217](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-217) |
| Now | [80:151](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=80-151) | [80:198](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=80-198) |
| Contact & footer | [26:250](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-250) | [27:230](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=27-230) |
| Projects archive | [43:90](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=43-90) | [43:177](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=43-177) |
| WalletX article template | [45:94](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=45-94) | [45:218](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=45-218) |
| About page | [81:90](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=81-90) | [81:151](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=81-151) |

Supporting frames: [V3 Design Foundations](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=22-92), [Article Components](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=42-89), [Living Workspace static hero](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-124). Foundations includes legacy specimens; active surface wins when values differ. Do not implement from page `48:621` (Projects Prototype duplicates).

Inspection: geometry/type/paint read on active home sections, archive, WalletX, About and experience overlays. Renderings reviewed: both homes, archives, WalletX pages, About pages, Telkom desktop/mobile. DBS overlay geometry/type inspected; its screenshots and full interactive behavior still require Phase 0 QA. Not a certification of all Figma variable bindings or prototype connections.

## 3. Creative direction — Warm Editorial

**Personal engineering portfolio first; editorial character second; 3D as a signature.** Website is personal, quietly confident, natural, professional and curious. Not a creative studio, CV, SaaS landing page or product gallery. Typography is the primary design material; whitespace and alignment form the visual rhythm. The workspace is the signature illustration; technical visuals belong inside articles.

- Home hero = identity; Projects = what I build; Experience = what I contribute; About = who I am; Now = what I am exploring.
- Use the restraint of a personal editorial index. Avoid filling empty space with arbitrary UI.
- Juan Martinez and Sulhan Fuadi inform text-first project discovery and narrative. Emilia Psacharopoulos informs detail interaction only. Do not copy their visual design.
- Interface language English. Copy in Figma may be draft; validate facts and personal statements before production (PRD content rules).

## 4. Color system

### 4.1 Observed colors and semantic roles

| Semantic token (proposed name) | Observed hex | Role / source |
|---|---|---|
| `canvas` | `#F6F4EF` | Active page backgrounds and modal surface |
| `ink` | `#282822` | Name, headings, primary prose; modal backdrop base |
| `muted` | `#656057` | Descriptions, secondary copy, metadata |
| `olive` | `#4B5944` | Professional role, text CTA, year/label, italic statement |
| `forest` | `#26382F` | Text project titles; primary dark green treatment visually consistent |
| `rule` | `#C8C2B7` | Observed quiet divider between experience entries |

Important: earlier palette proposals `#F8F7F4`, `#24221F`, `#52634C` are **not** the current measured V3 palette. Do not replace observed colors with those proposals. Article neutral panel, exact primary action fill/hover, other border variants, focus ring and overlay alpha require targeted verification; use current frame values once extracted. Screenshot rendering may alter perceived color; use paint values rather than eyedropping scaled screenshots. No dark mode in v1.

### 4.2 CSS mapping example (implementation proposal, not existing code)

```css
:root {
  --color-canvas: #f6f4ef;
  --color-ink: #282822;
  --color-muted: #656057;
  --color-olive: #4b5944;
  --color-forest: #26382f;
  --color-rule: #c8c2b7;
  --shell-max: 1248px;
  --archive-max: 880px;
  --intro-max: 960px;
  --prose-max: 720px;
  --dialog-max: 704px;
}
```

Names are proposed; use existing project token conventions if suitable. Keep a single semantic source; do not repeat hex values through page components. Derive focus and interactive colors only after accessibility check. Do not use the divider as normal text color. Audit contrast at actual rendered colors, including links, focus states, disabled states and article panels.

## 5. Typography — measured V3

V3 is **not** a single-font design. Latest Projects, Experience and About use Instrument Sans; the original hero, shared shell, Now and WalletX template retain Manrope. IBM Plex Mono is restricted to small technical metadata and code. Do not revert the refined sections to Manrope or silently restyle the older sections to Instrument Sans. Global font unification is a separate owner decision.

| Family | Usage observed | Required styles observed |
|---|---|---|
| Manrope | Hero, brand, shared shell/footer, Now, WalletX article | Regular, Medium, SemiBold, Bold |
| Instrument Sans | Selected projects, archive, Experience, modal, About | Regular, Medium, Medium Italic |
| IBM Plex Mono | Technical metadata/code and Now location label | Regular, Medium |

### 5.1 Type scale (observed; size / line-height / tracking)

| Element | Desktop | Mobile | Family / weight |
|---|---|---|---|
| Wordmark `steven.` | 21 / 29 / −0.6px | Same | Manrope Bold |
| Hero name | 64 / 72 / −2.4px | 42 / 49 / −1.4px | Manrope SemiBold |
| Hero greeting | 19 / 30 / −0.1px | 17 / 27 / 0 | Manrope Regular |
| Hero role | 27 / 38 / −0.5px | 23 / 33 / −0.4px | Manrope Medium |
| Hero body | 17 / 27 / 0 | Same | Manrope Regular |
| Hero caption | 14 / 22 / 0 | Same | Manrope Regular |
| Selected projects heading | 28 / 34 / −1.5% | Inspect exact mobile style | Instrument Sans Medium |
| Project title | 24 / 32 / −1.2% | 22 / 29 / −1.2% | Instrument Sans Medium |
| Project description | 16 / 26 / 0 | Same | Instrument Sans Regular |
| Archive H1 | 44 / 52 / −2% | 36 / 44 / −2% | Instrument Sans Medium |
| Archive intro | 17 / 27 / 0 | Same | Instrument Sans Regular |
| Archive year | 14 / 22 / 0 | Same | Instrument Sans Medium |
| Experience heading | 28 / 34 / −1.5% | Inspect exact mobile style | Instrument Sans Medium |
| Modal organization | 28 / 34 / −1.5% | 26 / 32 / −1.5% | Instrument Sans Medium |
| Modal role | 16 / 26 / 0 | Same | Instrument Sans Regular |
| Modal period / narrative label | 14 / 22 / 0 | Same | Instrument Sans Medium |
| Modal narrative | 17 / 28 / 0 | Same | Instrument Sans Regular |
| Modal Close / link | 16 / 24 / 0 | Same | Instrument Sans Medium |
| About section label | 16 / 24 / 0 | Same | Instrument Sans Medium |
| About personal statement | 42 / 50 / −1.5% | 32 / 39 / −1.5% | Instrument Sans Medium + Medium Italic |
| About home narrative | Inspect exact desktop layer | 17 / 28 / 0 | Instrument Sans Regular |
| About location | 14 / 22 / 0 | Same | Instrument Sans Regular |
| About H1 | 48 / 56 / −2% | 38 / 46 / −2% | Instrument Sans Medium |
| About page lead | 22 / 34 / −0.5% | 20 / 31 / −0.5% | Instrument Sans Regular |
| About prose heading | 24 / 32 / −1% | 22 / 30 / −1% | Instrument Sans Medium |
| About page prose | 19 / 31 / 0 | 17 / 28 / 0 | Instrument Sans Regular |
| WalletX H1 | 64 / 72 / −2.4px | 42 / 49 / −1.4px | Manrope SemiBold |
| WalletX subtitle | 34 / 43 / −1px | 23 / 31 / −0.5px | Manrope SemiBold |
| WalletX section H2 | 26 / 35 / −0.6px | 23 / 31 / −0.5px (main prose) | Manrope SemiBold |
| WalletX prose | 19 / 30 / −0.1px | 17 / 27 / 0 | Manrope Regular |
| WalletX caption | 14 / 22 / 0 | Same | Manrope Regular |
| Technical metadata | 12 / 19 / +0.1px | Same | IBM Plex Mono Medium |
| Code block | 13 / 23 / 0 | Same | IBM Plex Mono Regular |
| Now heading | 26 / 35 / −0.6px | Inspect exact mobile style | Manrope SemiBold |
| Contact heading | 34 / 43 / −1px | Same | Manrope SemiBold |
| Footer body | 14 / 22 / 0 | Same | Manrope Regular |

All sizes/line heights px at reference widths; `tracking` percentages convert to CSS em (−1.5% = `-.015em`). Do not confuse font weight with tracking. Load actual licensed fonts/weights/italic, verify glyph appearance and layout shifts. Use local fonts or compatible `next/font` strategy after repository audit; no reliance on unverified remote font URL. Font files are not delivered by this document. Use font-family tokens for shell, editorial, and code. Keep font fallback documented; owner approval required for visible substitution. Headings should be semantic independently of display size.

## 6. Layout, grid and responsive rules

### 6.1 Reference geometry (observed)

| Surface | Desktop frame | Mobile frame | Important layout |
|---|---|---|---|
| Home | 1440 × 2721 | 390 × 3662 | Full-page canvas; content 1248 / 342 |
| Archive | 1440 × 1848 | 390 × 2346 | Centered 880 / 342 reading column |
| WalletX | 1440 × 5075 | 390 × 6260 | Header/lead figure 960; prose 720; mobile all 342 |
| About | 1440 × 2294 | 390 × 2947 | Intro 960; prose 720; mobile all 342 |
| Experience overlay | 1440 × 900 | 390 × 844 | Dialog 704 × 588 desktop; fullscreen mobile |

Frame heights are inventory only, never CSS fixed page heights. Home shell horizontal margins 96px desktop and 24px mobile. Center desktop content at 1248px max; intro 960px, archive 880px, prose 720px. At 1440 this places archive at x=280, intro at x=240 and prose at x=360. Use one shell with narrower reading wrappers, not separate unrelated grids.

### 6.2 Observed section rhythm

| Home section | Desktop frame height | Mobile frame height | Key geometry |
|---|---:|---:|---|
| Header | 97 | 134 | Desktop top 24, inner nav 48 high; mobile stacked two rows |
| Hero | 610 | 983 | Desktop top/bottom 48/32, 600 + 48 + 600; mobile top/bottom 32/40, gap 24 |
| Quick context | 100 | Included in hero | Desktop gap 24, bottom 48; divider before context |
| Selected heading | 116 | 90 | Desktop top/bottom 24, gap 8; mobile bottom 24 |
| Selected list | 578 | 696 | Entry inner gap 8, padding top/bottom 16/24; archive CTA padding bottom 64 |
| Experience | 293 | 405 | Desktop 360 + 64 + 824, bottom 64; mobile stack gap 12, bottom 40 |
| About | 423 | 636 | Desktop label/content gap 32, bottom 48; mobile gap 24, top/bottom 24/40 |
| Now | 205 | 189 | Separate section, gap 24; bottom 48 desktop / 40 mobile |
| Contact/footer | 299 | 529 | Desktop gap 32; mobile gap 24; bottom 24 |

Spacing observed includes 4, 8, 12, 16, 24, 32, 40, 48, 64, 96, 168px. Use these where relevant rather than imposing a new scale. Article prose sections use 48px gap. Header/footer divider lines are quiet and thin. Do not add boxes between all sections.

### 6.3 Responsive implementation proposal (P)

- Reference 390 and 1440 are required parity points. For intermediate widths use flexible containers (e.g. `width: min(100% - 2 * var(--gutter), var(--max-width))`), fluid gutter and sensible media queries. A suggested gutter interpolates from 24 to 96px; confirm at actual viewports.
- Suggested first breakpoint for desktop split layout: ~1024px, adjusted to text/visual fit. Switch early enough that long names, role, and modal labels do not collide. Tablet may need a smaller gap before stacking; there is no approved tablet frame yet.
- Preserve DOM/reading order. Mobile About: label → statement → narrative → link → location. Hero: identity → copy → CTAs/social → workspace/caption → prior experience. Experience dates below role on mobile, right-aligned on desktop.
- No fixed line breaks except where visually intentional at reference widths; allow narrow text to reflow (especially project names, DBS, long contact address). Use `min-width: 0`, `overflow-wrap` where appropriate; no truncation of essential content.
- Test 320/390/768/1024/1440px and zoom 200%. Page must not scroll horizontally. Technical code/figures/tables may have accessible localized horizontal scroll when necessary.

## 7. Shared site shell

**Header (O):** wordmark `steven.` left, desktop text navigation right: Work/Projects, Experience, About, Now, Résumé. Home label Work; archive/article active Projects; About has active state. Mobile wordmark + `Semarang, ID` above horizontal text navigation, followed by divider. Résumé reachable from home/contact even if omitted from compact nav. No invented hamburger, floating pill nav, sticky behavior, blur or theme switch. Map nav destinations correctly: Work on homepage to selected section or Projects archive consistent with owner-approved flow; from inner pages return to appropriate home anchor; Experience and Now are anchors, not routes. Explicit active indication (e.g. existing underline), `aria-current` where applicable, focus visible; logo returns home. Resolve exact Work/Projects label/destination inconsistency in Phase 0, not by creating extra pages.

**Actions (O/A):** desktop hero two rectangular controls `Selected work` (dark forest fill, light text) and `View résumé` (quiet outline), with GitHub/LinkedIn/Email as text links below. Preserve visual size and relative emphasis; mobile actions side by side when fit, wrap if necessary. No pill treatment. Verify exact button properties before implementation.

**Contact/footer (O):** `Let's talk.` heading, short invitation and owner-approved email; right-side Email me and View résumé with GitHub/LinkedIn beneath. Thin dividers above contact and above footer. Desktop footer left copyright, middle identity/location, right Back to top; stack mobile. Contact content and links are data-driven and validated, not fabricated. No form or extra conversion section.

## 8. Homepage — section implementation

### 8.1 Hero and Living Workspace

- **O:** left introduction 600px, right visual 600px with gap 48 at desktop. Name line break shown after Jonathan. Hero name is strongest display type; role olive; body muted. Right visual box 600 × 500 plus 14/22 caption (8px gap). Mobile inner hero 342px and workspace group 342 × 320 including caption. Keep natural integration into page canvas, not card or floating white square. Reserve aspect ratio to avoid CLS.
- **A:** The Living Workspace is the sole signature scene; ivory monochrome clay, small faceless/stylized engineer, retro computer, desk, keyboard, chair, books, coffee station, soft daylight and contact shadows, stable isometric/orthographic camera. Current frame is static, not actual animation. Do not invent a replacement portrait, game experience or dramatic 3D UI.
- **A:** Planned loop ≈45s: code 0–20, stretch/stand 20–24, walk 24–28, take/drink coffee 28–36, return 36–41, sit/code 41–45. Start/end match, no audio. Timing is a planning target, not measured Figma animation. _As built (v6): 24 s loop, 720 frames at 30 fps; see the Living Workspace v6 record in IMPLEMENTATION_PLAN.md._
- **P:** Separate R3F/Three + Remotion production module; render optimized WebM/MP4 after POC, static poster first, no live WebGL on default home. Maintain the exact composition; do not block core page on media. Pause/play accessible, pause offscreen/hidden tab, reduced-motion poster default and graceful fallback. Animation controls should be restrained and not cover character. Controls and intermediate motion frames are not fully designed in Figma; review during Phase 6. See PRD §8.

### 8.2 Selected projects

**O/A:** Current heading is `Selected projects`, not old `Selected Work`. Support line: `A few projects, and the problems behind them.` Text-only single column. Four entries in order: Chatbot KKN UNDIP, WalletX, FTTH Monitoring Dashboard, InvestSense AI. Title forest, description muted. No thumbnails, cards, badges, numbering, year per entry, decorative arrows, or horizontal rules between entries in the current rendering. Let whitespace define separation. Archive link `View all projects` understated underlined olive, left aligned. Desktop list spans shell but text uses a narrower readable line; verify exact nested text width in Phase 0. Do not stretch body to full 1248px. Mobile same sequence; title 22/29 and paragraph 16/26. Entries route directly to published articles; `View all projects` to `/projects`. Use single reusable text entry and one data source. Do not copy the hero CTA text to replace the section heading. Drafts are preview-only, as PRD specifies.

### 8.3 Experience list

**O/A:** `Experience` + `Select an experience for the short story.` left column (360px), entries in right 824px; gap 64. Two rows: Telkom Indonesia (Full Stack Developer Intern) and DBS Foundation Coding Camp (Full-Stack Web Development · Training). Organization name forest, role muted, right-aligned period. Desktop rows 114px each separated by one 1px quiet line. Mobile stacked heading, two rows, period below role; one quiet divider. No photo, logos, decorative timeline or extra CTA button. Use semantic button or clearly labelled text control for modal, not nested links or `div` click. Show visible hover/focus affordance without introducing a decorative card. Do not add an `/experience` route. Validate copy, role, date and contribution before public release.

### 8.4 About — Personal Editorial (owner approved B)

**O/A:** no photograph, avatar, portrait or substitute human illustration. Thin boundary, restrained `About me` label (16/24), then asymmetrical typography-driven composition: 456px statement / 168px gap / 624px narrative at desktop. Statement exactly as current frame: `Curious by nature.` (ink) and `An engineer by choice.` (olive italic). Location beneath statement. Right column contains three first-person paragraphs about curiosity, learning with others, football and data; first primary text, following muted. Underlined `More about me` link to `/about`. Mobile uses 32/39 statement, 17/28 body, 24px narrative gap; location last. Do not overemphasize statement into agency slogan. Preserve owner-approved content or mark draft; no made-up beliefs/hobbies. Do not revert to biodata or combine Now as third column.

### 8.5 Now

**O/A:** separate simple section with divider, heading Now left and narrative right; stacked on mobile. Current design retains Manrope and a small IBM Plex Mono olive location label on desktop. Mobile shows the concise current-activity paragraph rather than the full desktop metadata block. Preserve the visual priority; update activities from content data, and resolve any meaningful desktop/mobile content discrepancy rather than silently discarding essential information. No dashboard, activity cards, timestamps fabricated from system date, or `/now` route.

## 9. Projects archive `/projects`

**O/A:** same shared header/footer, centered 880px desktop column, 342px mobile. `Projects` H1, introduction `Things I’ve built, problems I’ve explored, and lessons I’m still learning.` Group headings years 2026 and 2025 in small olive Instrument Sans with a quiet rule. Text list only. 2026 includes four selected projects followed by Diponegoro Chemistry Fair 2026, Rekan Wicara, WarnaAjar. 2025 includes Diponegoro Chemistry Fair 2025. This is a Figma content inventory, not verification of dates, completed status or separate project existence. Render only published records. Bottom closing line and underlined `Back to selected work` link, then shared contact/footer. No filtering, search, pagination, grids, thumbnails or card wrappers. Keep titles easily discoverable and responsive. Link semantics: title is an anchor, not generic arrow button; no dead links or hover-only affordance. See PRD draft gate.

## 10. Project detail `/projects/[slug]`

WalletX is the approved structural template; its technical prose, example pseudocode, diagrams and test claims are explicitly draft. Reuse design patterns, not unverified content. Keep the existing Manrope/IBM Plex Mono article typography; do not apply new editorial font globally without owner approval.

**O — composition:** header 960px center (desktop), 64px top/40 bottom padding, 24px inner gap. Back to Projects, WalletX title, subtitle, technical category/date, role, stack, source link. Lead actual Telegram screenshot inside warm neutral figure region 960px wide + caption; prose centered 720px with 48px between main sections. Mobile all 342px, header top/bottom 40; title and prose reduced appropriately. No card-like wrapper enclosing the whole article. Shared footer after article.

| Article element | Visual treatment |
|---|---|
| Heading/prose | Clear hierarchy, readable width, natural paragraph rhythm; no mandatory template headings |
| Figure | Actual permitted asset, neutral support surface if matching Figma, intrinsic aspect ratio, caption and alt; 16px figure/caption gap observed |
| Architecture diagram | Warm neutral panel with simple rectangular nodes and text labels; meaningful connections; not decorative stock diagram |
| Code | IBM Plex Mono 13/23, restrained warm panel, preformatted, localized scroll on narrow widths; no giant dark code terminal unless approved |
| Note / callout | Quiet neutral background, small semantic heading + paragraph; use sparingly |
| Quote / question | Subtle left rule, olive typography, supporting text when needed; not fake quotation |
| Evidence table | Text-first thin horizontal rules, readable row labels, real evidence; avoid dashboards or fake charts |
| Article navigation | `More things I’m building`, previous/next/back where targets published, understated links |

Inspect exact panel paint and spacing on article components before coding. Provide accessible reading order for diagrams, captions and tables. Use responsive images rather than scaling text to illegibility; if image truly needs native detail, localized scroll with accessible cue. Article TOC is optional and not a mandatory new sidebar. See PRD content structure. Never ship screenshot placeholders or `CONTENT PENDING` frames as production articles. Technical claims (including WalletX duplicate detection, Redis fallback, and tests) need code/evidence review.

## 11. Experience modal — Editorial reading overlay

**A:** three-part narrative only: Problem → Solution → Outcome; DBS Challenge → My approach → What I learned. Header organization, role, period and close; optional related project link. No dedicated Experience page. No article, additional overview, skills, certificates, tech badges, pictures, nested cards, illustrations or fake metrics. Around 100–150 words or less. Factual copy requires review.

### 11.1 Desktop (O)

- Telkom and DBS overlay artboards 1440×900. Panel 704×588 at x=368/y=156 (centered), background `#F6F4EF`, corner radius **4px** (not the earlier suggested 8–12px). Padding 40px vertical / 48px horizontal, internal content width about 608px; 32px between header, narrative and footer. Quiet edge, no heavy shadow. Backdrop paint base `#282822`; screenshot is near-solid dark charcoal. Exact alpha not measured, verify against current overlay, do not assume earlier translucent spec.
- Header: organization title 28/34 Instrument Sans Medium, role 16/26 muted, period 14/22 medium; `Close` is a small underlined text control at top right (not obligatory X icon). No generic `Experience Details` label.
- Three rows: compact olive labels in left column, ink narrative 17/28 in wider right column; 24px vertical gap. Screenshot shows ~136px from label column start to narrative start; treat as measured visual approximation, inspect nested instance for exact grid. Labels not numbered or boxed. Optional underlined related-project title at bottom, no repeated action button.
- **P:** web `max-width: 704px`, width responsive to viewport margins, height content-driven; cap around 85dvh or viewport minus safe margins, scroll internally if needed. Maintain centered composition; on shorter screens ensure close and content accessible. Do not use fixed 588px height.

### 11.2 Mobile (O)

- Fullscreen 390×844 panel, radius 0. Header 160px reference, 24px inset; title 26/32, `Close` at top right; role/period below. Narrative reading region 604px reference with 24px horizontal insets, stacked label then paragraph, comfortable 17/28 body. Related link footer 80px reference, 24px top/32px bottom inset. These heights are Figma specimen only.
- **P:** use `100dvh` with compatible fallback and safe area support; header and footer remain reachable, flexible scrolling body, no hidden text if copy grows. At short viewport or 200% zoom allow safe scrolling layout. Close and related link must not overlap content. Do not shrink font to fit.

### 11.3 Interaction and accessibility (A/P)

Open via keyboard or pointer on entry. Modal labelled by organization title, `aria-modal`, trap focus; initial focus on close or suitable heading, restore trigger focus/scroll position on dismissal; background inert and body scroll locked without layout jump. Close via visible text button, Escape, desktop backdrop click; click within modal must not dismiss. Related link only when published; navigation closes modal cleanly. Reusable content model, shared desktop/mobile component using CSS. State transitions subtle fade/small translation if approved; proposed 120–180ms ease-out; reduced motion disables translation/animation. Figma prototype behavior not proven by screenshot; validate implementation with actual tests. No new route/history entry required for modal.

## 12. About page `/about`

**O/A:** text-based personal narrative; no photos, avatar, collage, skills grid or timeline. Global header/footer. Intro width 960 desktop (top padding 64, gap 24, bottom 16), back to home link, `About me.` H1, larger first-person lead, location. Prose 720 desktop, centered, main gap 48. Observed section headings: `Learning by building`, `Start with a problem`, `Football, and the questions it opens`, `Still learning`. Each contains short natural paragraphs with alternating primary/muted text. Closing divider + inviting sentence + understated `See what I’m building` and `Say hello` links. Mobile 342px, lead 20/31, body 17/28, same reading order. No arbitrary sidebar, illustrations, personal claims or fake quotes. Text should be curated and approved by owner; visual baseline is not biographical evidence.

## 13. Component handoff (suggested names; adapt existing repo)

| Component | Required responsibilities |
|---|---|
| `SiteHeader`, `SiteFooter`, `ContactSection` | Shared layout, routes/anchors, focus states, responsive nav |
| `PageContainer`, `ReadingColumn`, `SectionHeading` | Tokenized widths, semantic heading levels, no nested unnecessary shells |
| `TextLink`, `ActionLink` | Consistent links/actions, keyboard visibility, correct anchors/buttons |
| `Hero`, `LivingWorkspace` | Identity, poster, responsive stable media, optional animation enhancement |
| `ProjectList`, `ProjectEntry` | Shared text entry with context variants; no visual divergence via copy/paste |
| `ProjectArticle`, `ArticleFigure`, `ArticleCode`, `ArticleNote`, `ArticleTable` | Accessible trusted MDX components, evidence and caption treatment |
| `ExperienceList`, `ExperienceEntry`, `ExperienceDialog` | Reusable editorial modal with three rows; desktop/mobile via CSS |
| `AboutPreview`, `AboutPageContent`, `NowSection` | Text-first, distinct personal content and reusable typography |

Do not create an oversized generic design-system library. Reuse where real duplication exists. Suggested names do not override repo conventions. MDX content and components should remain separate from layout and publication metadata.

## 14. Asset policy

| Asset | Figma reference / status | Implementation rule |
|---|---|---|
| Living Workspace static | [26:124](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=26-124) / [23:132](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-132) | Approved visual reference; export actual permitted asset; verify clean source and rights |
| WalletX screenshot | [23:126](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-126), article figure [45:116](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=45-116) | Authentic cropped reference; redact sensitive data; verify permission before use |
| FTTH/InvestSense/DCF | [23:122](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-122), [23:123](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-123), [23:124](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-124) | Article-only, after actual assets and permissions verified; no internal company data |
| KKN screenshot | [23:128](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-128) marked placeholder in prior inventory | Replace with actual allowed capture; not public placeholder |
| Formal portrait | Old asset [23:125](https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN?node-id=23-125) | DO NOT use on homepage or About; superseded by no-photo decision |
| CV / fonts / 3D rig | Not delivered with DESIGN.md | Locate owner-approved assets and record provenance/license; no fake CV or stock substitute |

No screenshot flattening of entire website. Export only art or figures; recreate text/layout/components in HTML/CSS. Maintain asset manifest (source, license/permission, purpose, redaction, dimensions). Optimize images and reserve dimensions; use SVG diagrams where appropriate. No new paid generation or external services without approval.

## 15. Anti AI-slop and non-negotiable exclusions

- No generic SaaS layouts, bento grids, project thumbnails in list, rounded card walls, glass, gradients, decorative blobs, fake stats, badges, gratuitous icons, heavy shadows or huge empty spaces.
- No generic component-library modal skin; no large CTA inside experience overlay. No added experience page or long modal article.
- No new serif-dominant identity, global font replacement, or creative-agency headline in hero. Do not reduce font sizes merely to fit a rigid layout.
- No portrait/avatar for About, no fake photographs or product screenshots, no fake credentials or metrics.
- No duplicated navigation/CTAs, unnecessary animation, generic placeholder content, or copying reference sites. No unrelated feature additions.
- Preserve quiet editorial asymmetry, strong alignment, readable text, subtle dividers, natural copy and intentional space. Visual simplicity is achieved through careful typography, not absent design effort.

## 16. Design QA / implementation acceptance

Before a phase is accepted, capture actual implementation screenshots at matching 1440 and 390 viewport widths; compare with canonical Figma nodes, not old screenshot clones. Save evidence paths and known deviations. Intermediate widths verify responsive behavior rather than pixel matching. Use browser and accessible semantic checks; screenshot alone cannot establish behavior.

| Check | Acceptance |
|---|---|
| Visual tokens | Current palette and role-specific font families/weights loaded; exact type scales match measured reference or approved deviation |
| Shell | 1248/880/960/720 widths used appropriately; 96/24 reference gutters; responsive nav and footer |
| Hero | Name/role clear, artwork properly integrated with stable media space, static fallback works |
| Project lists | Text-first, heading `Selected projects`, correct type, order, links, no images/card decorations |
| Article | Correct widths, reading type, figure/caption, code/table overflow localized, no unpublished placeholder |
| Experience | Correct entries and dates, no page, accessible modal; desktop 704px/radius4 reference, mobile fullscreen |
| About | Personal Editorial asymmetric layout, no photo, italic olive statement, correct mobile order |
| Accessibility | WCAG 2.2 AA target, contrast normal text ≥4.5:1 and large text/UI ≥3:1 where applicable; meaningful headings, focus visible, keyboard and zoom; comfortable targets (aim 44px) |
| Responsive | 320/390/768/1024/1440, no global overflow, clipping, overlap or inaccessible close button |
| Interaction | Correct anchors, internal/external links, modal focus/escape/backdrop/restore, reduced motion, poster/video failure states |
| Quality | No console errors attributable to implementation, no visual slop or unauthorized redesign; test and evidence per AGENTS and implementation plan |

Do not require identical full-page height if final validated copy differs; compare geometry, hierarchy, line breaks and reading flow. Do not mark parity PASS when Figma/browser is unavailable. Report `NOT RUN`, missing state, and safe next steps. Keep previous sections intact when changing one component.

## 17. Open items / Phase 0 freeze gate

- [ ] Confirm exact font licensing/loading, all current text styles, mixed-font choice and font metrics; do not unify fonts without owner approval.
- [ ] Inspect nested instances for precise nav/action/experience row type, mobile section heading type, desktop About narrative type, article panel colors, rule variants, focus/hover states, overlay opacity and modal label column width. This document records measured values where available, not invented exactness.
- [ ] Confirm header link mapping and active states across routes (Work vs Projects); confirm mobile nav tap targets and contact wrapping.
- [ ] Verify DBS overlay rendering and prototype/open-close behavior for both experiences; mobile safe areas and scroll behavior are web implementation items.
- [ ] Verify/export approved hero artwork, valid CV/social/demo URLs, licensed font files, authentic project figures, asset provenance; actual asset files and animation rig not included here.
- [ ] Validate copy/years/roles/project evidence against source materials. WalletX template includes explicitly illustrative material; other articles still CONTENT PENDING. Do not publish drafts as finished projects.
- [ ] Confirm tablet layout, responsive breakpoints, media controls and reduced-motion variants as implementation decisions. No tablet or animated workspace frame was audited here.
- [ ] Run final visual and accessibility QA before declaring design freeze/production ready. Repository was not inspected while preparing this design document.

**Final instruction:** implement the current V3, not a new creative direction. When unsure, preserve established identity, inspect the relevant Figma node, and record the smallest necessary decision. Never let a framework default replace the design.
