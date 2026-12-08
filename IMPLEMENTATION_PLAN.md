# IMPLEMENTATION_PLAN — Personal Engineering Portfolio

**Version:** 1.0 · **Date:** 2026-12-02  
**Status:** Phase 0 audited; Phase 1A remediation verified with remaining conditions; later phases not started.  
**Read first:** [PRD.md](PRD.md) · [AGENTS.md](AGENTS.md)

## Status update - Phase 0 and Phase 1A

Phase 0 repository and Figma audit completed; final design freeze remains pending asset rights and visual acceptance. Phase 1A uses Next.js 16.4.6 and React 19.3.1, restores text social metadata, and has passed typecheck, lint, build, local HTTP and four desktop/mobile Playwright smoke tests. Production dependency audit reports zero vulnerabilities; the development tree retains three moderate entries in Sucrase, glob and minimatch. The production origin and permitted social preview image remain unverified. Seven existing lint warnings remain. Phase 1A is ready with conditions; no release is authorized.

Acceptance IDs AC-03.x refer to the original homepage phase, now Phase 4; AC-04.x refer to the original projects phase, now Phase 3. These IDs are retained for traceability; all quality gates still apply.

## 0. Strategy and delivery model

Implement approved Figma V3 in small, verifiable phases. Freeze the visual baseline before production coding; no V4 redesign. Prioritize working responsive core, then content and animation, then release. Use existing repository and stack if suitable. Do not infer installed versions or create a fresh project before inspecting repo. Checkboxes below track remaining work and are not evidence of past results. Owner can authorize phases separately or all in order. No schedule or time estimate is promised.

### Dependencies

```mermaid
graph TD
  P0[0 - Discovery and audit] --> P1A[1A - Technical foundation]
  P1A --> P1B[1B - Design system and shell]
  P1B --> P2[2 - Content architecture]
  P2 --> P3[3 - Projects and articles]
  P2 --> P4[4 - Homepage and modal]
  P3 --> P4
  P1B --> P5[5 - About page]
  P4 --> P6[6 - Living Workspace]
  P2 --> P7[7 - Content finalization]
  P3 --> P8[8 - Integrated QA]
  P4 --> P8
  P5 --> P8
  P6 --> P8
  P7 --> P8
  P8 --> P9[9 - Release approval]
```

Phase 6 can run independently after static hero contract is agreed. Phase 7 can run incrementally alongside UI work. If P6 is blocked, static fallback is valid for development/preview; public static-only release requires owner approval. Do not allow content work to block component development, but do not ship fabricated/unfinished public articles.

## Phase 0 — Repository discovery & final design freeze

**Goal:** establish exact starting point and visual source of truth. **Depends on:** access to existing repo and Figma or approved exports.

- [ ] Read repo instructions, git status/branch, manifests, lockfiles, scripts, framework/config, existing content/assets, tests and deployment setup. Establish baseline test results without modifying unrelated work.
- [ ] Confirm whether to refactor existing portfolio or use approved new scaffold. Preserve existing data and user work. Confirm package manager, runtime, compatible versions, build command and deployment target.
- [ ] Inspect Figma active frames in PRD table, including current homepage, Projects, WalletX article, About, both desktop/mobile overlays. Review actual screenshots (not only layer structure). Check design inconsistencies, mobile clipping, nav, overlay states, and cross-page alignment.
- [ ] Extract exact design token mapping: fonts (actual licensed weights), line heights/letter spacing, colors, borders, spacing scale, global content width, article reading width, modal dimensions, hero visual aspect ratio, responsive differences. Resolve discrepancies between current frames and stale foundations. Do not silently pick older token values.
- [ ] Inventory assets: approved static workspace, CV, product screenshots/diagrams, logo/icons, font files or valid licensed source. Record asset provenance and privacy permission. Do not expose proprietary asset files.
- [ ] Create a brief implementation handoff note (e.g. `docs/design-handoff.md` if consistent with repo) with Figma node links, verified tokens, asset paths/ownership, visual comparison snapshots, gaps, and owner-approved exceptions. No Figma changes unless requested.
- [ ] Identify actual project records, valid CV/social links, pending content. Confirm design freeze with owner if visual discrepancies materially affect appearance. Minor spacing implementation interpretations can be documented rather than blocking.

**Acceptance criteria**

- AC-00.1 Active source frames and repo baseline identified; no stale prototype copy used.
- AC-00.2 Token mapping and assets/gaps documented; visual review complete or explicit blocker.
- AC-00.3 Stack and commands verified against repo; no unapproved migration or destructive changes.
- AC-00.4 Known content gaps and design differences separated from confirmed requirements. If design cannot be inspected, report partial freeze, do not claim fidelity; proceed only with safe foundations or approved exports.

**Deliverable:** baseline report, design handoff note, verified stack and test commands. Owner-approved design freeze is release prerequisite.

## Phase 1A - Technical foundation

**Goal:** supported framework, App Router, local fonts, metadata, repeatable checks and legacy compatibility. **Depends on:** P0. Status: core checks and desktop/mobile smoke tests passed; remaining conditions are the unverified production origin/social image and three moderate development audit entries.

- [x] Verify React and Next compatibility, dependency tree, local fonts, text social metadata, strict typing, lint, build, and dev/production smoke checks.
- [x] Verify desktop/mobile hydration, locale persistence and race, legacy navigation/modal, font loading and overflow; document security residuals and blockers.
- [ ] Verify production origin and permission for a social preview image before adding absolute URLs and an image.
- [ ] Preserve local work. Acceptance requires the owner's Phase 1A criteria and applicable AC-01.4; no quality gate below is waived.

## Phase 1B - Design system and shared shell

**Goal:** maintainable responsive foundation. **Depends on:** P1A.

- [ ] Reuse existing Next.js/TypeScript setup or initialize compatible App Router if repo audit indicates and owner agrees. Set strict type checking. Preserve existing lockfile and useful infrastructure.
- [ ] Configure styling using semantic design tokens from P0, licensed font strategy/fallbacks, base typography, layout widths, responsive spacing, reduced-motion defaults, visible focus styles.
- [ ] Build shared `SiteHeader`, navigation (incl. mobile behavior according to design), `SiteFooter`, `PageContainer`, text links, headings/section layout, article reading-width wrapper. Use semantic landmarks and skip link.
- [ ] Configure baseline metadata, error/not-found experience, lint/typecheck/test/build scripts. Choose test infrastructure compatible with repo; do not add redundant tooling.
- [ ] Verify header/footer and shell at 390px and 1440px, intermediate widths, keyboard navigation; check fonts loaded and no unexpected global overflow.

**Acceptance criteria**

- AC-01.1 Shell follows active V3 without generic UI skin; no global redesign.
- AC-01.2 Responsive layout and navigation work without duplicated pages; no overflow at 320–1440px.
- AC-01.3 Semantic tokens and fonts are mapped to actual Figma. Document any approved fallback.
- AC-01.4 Typecheck, lint, build and baseline test scripts runnable; existing regressions investigated, not hidden.

**Deliverable:** running local shell with verified design primitives and repeatable scripts.

## Phase 2 — Content architecture & reusable article elements

**Goal:** one trustworthy content source, scalable without database. **Depends on:** P1B.

- [ ] Define typed schema and build-time validation for project metadata, experience and Now. Use local MDX or equivalent existing compatible content setup. Separate metadata index and article body only if needed; avoid duplicated metadata.
- [ ] Implement published-only selectors: all projects grouped by year (stable order), featured list ordered explicitly, project by slug, optional previous/next, related link resolver. Handle unknown slugs. Validate unique slug, year, status, featured order, relatedProjectSlug, links and required fields.
- [ ] Add draft/published semantics: draft preview isolated from production; no draft in production routes, sitemap, lists or modal related links. Fail build on broken references for published content. Avoid runtime filesystem reads in client.
- [ ] Add WalletX sample template using trusted local MDX; use verified assets and mark draft content. Build prose, heading, figure/caption, code block, table, quote, note/callout, diagrams/image components. Optional TOC only if justified by length and Figma.
- [ ] Unit-test selectors/schema (invalid/duplicate slug, feature ordering, grouping, missing fields, draft exclusions, unknown slug, related link absent). Test escaping/link validation as appropriate.

**Suggested logical layout (adapt to repo; not mandatory paths)**

```text
src/
  app/
    layout.tsx
    page.tsx
    about/page.tsx
    projects/page.tsx
    projects/[slug]/page.tsx
    not-found.tsx
    sitemap.ts
    robots.ts
  components/
    layout/
    home/
    projects/
    article/
    experience/
    living-workspace/
  lib/content/
  styles/
content/
  projects/*.mdx
  experiences.*
  profile.*
  now.*
public/
  images/projects/
  media/workspace/
  documents/
tests/
  unit/
  e2e/
```

No requirement for database, API routes, remote CMS or separate blog. Exact schema/paths and dependency versions require P0 audit. Keep private input evidence outside public directories.

**Acceptance criteria**

- AC-02.1 One typed validated data source feeds all project lists and details.
- AC-02.2 Invalid or duplicate metadata and invalid published references are rejected; draft content cannot leak into public navigation or sitemap.
- AC-02.3 Article components accessible, responsive, readable and safe with trusted local content.
- AC-02.4 Content validation/selection tests pass; no fabricated final content.

## Phase 3 — Projects archive & detail routes

**Goal:** complete technical reading flow. **Depends on:** P2; integrate with P4.

- [ ] `/projects`: shared header/footer, title + introduction per design, chronological year groups, text-only list; no search/filter/pagination or decorative cards. Stable grouping; unknown year held for verification rather than guessed.
- [ ] `/projects/[slug]`: reusable article layout based on WalletX desktop/mobile. Use appropriate static generation for published records if supported. Metadata per project, valid back link, optional prev/next and valid repo/demo links. Unknown/draft slug 404 in production.
- [ ] Use verified article text and visuals or visibly labeled local preview. Support diagrams/screenshots with captions/alt, readable code, local table overflow, accessible content and optional TOC.
- [ ] Verify direct access, refresh, navigation from Home/archive, browser history, not found, draft exclusion, cross-links from modal. Confirm no route uses a flattened Figma screenshot as UI.
- [ ] Capture 390/1440 screenshots of archive and WalletX; compare to active frames. Check line lengths, font, mobile wide tables/code and asset loading.

**Acceptance criteria**

- AC-04.1 Archive lists all published projects, grouped by verified year; no images on lists.
- AC-04.2 Published article routes render via one template, direct navigation and back links work; unknown/draft routes do not expose draft content.
- AC-04.3 Technical elements legible, no global overflow, images genuine/authorized or draft-only; responsive metadata and article navigation correct.
- AC-04.4 Four selected articles required for public release; remaining articles may publish incrementally when verified. Route/component implementation can be done before content completion.

## Phase 4 — Homepage and Experience modal

**Goal:** implement active V3 home with real user flows. **Depends on:** P1B through P3.

- [ ] Build hero with approved identity, intro, links, workspace static poster and fixed aspect-ratio layout; include professional context desktop as shown in active design. No animation runtime yet. Preserve mobile layout.
- [ ] Implement Selected Projects using reusable text entry from content layer. Four published items in target release; preview may display explicitly marked draft data. Direct click to `/projects/[slug]` when accessible; View all projects → `/projects`. No thumbnails/cards.
- [ ] Build Experience list and one reusable editorial modal, driven by records for Telkom and DBS. Use active Figma overlays (see PRD), not default dialog appearance. Display organization, role, period; Problem/Solution/Outcome (training labels allowed); optional related-project link only if valid. No photo or extra sections.
- [ ] Ensure modal open/close, Escape, backdrop behavior, keyboard focus trap/restore, background inert/scroll lock, internal scroll, reduced motion, modal-to-project navigation. Keep trigger focus and scroll position on close. On mobile use approved full/near-full-screen pattern and accessible close.
- [ ] Build Personal Editorial About homepage: no portrait/placeholder image; asymmetric layout desktop, stacked mobile, natural copy, More about me → `/about`. Now separate, not third About column. Contact/footer and navigation remain consistent.
- [ ] Capture desktop/mobile screenshots of home and each modal. Compare to active Figma frames; fix typography, alignment, spacing, composition, modal proportions. Check mid-widths and keyboard.
- [ ] Test modal behavior for both experiences, multiple opens, close methods, focus, related link and no stale content. Test project links, About link, contact and nav as downstream routes become available.

**Acceptance criteria**

- AC-03.1 Home section order/content hierarchy matches active V3, no additional cards/pages or photo in About.
- AC-03.2 Project list is text-first, direct article links and archive link; final content four verified projects.
- AC-03.3 Each experience opens correct overlay; all close mechanisms, focus management, keyboard, scroll lock and mobile behavior work; no duplicate technical article.
- AC-03.4 Modal content only agreed three narrative sections + header + optional related link. Training not described as employment.
- AC-03.5 Home screenshots reviewed against Figma desktop/mobile; unresolved differences explicitly listed. All relevant checks pass before integration gate.

## Phase 5 — Dedicated About page

**Goal:** authentic text-first narrative. **Depends on:** P1B; integrate with P4.

- [ ] Implement `/about` using approved desktop/mobile frames. Preserve typography-driven editorial design, natural paragraphs, clear hierarchy and reading width.
- [ ] Use verified personal narrative: journey, how I think, beyond code, current explorations as appropriate. No photo, portrait, AI avatar, hobby cards, skills chart, fabricated beliefs or unnecessary illustrations.
- [ ] Reuse shared components and metadata; link Home/Projects/Contact as designed. Keep Now section on homepage; do not add `/now`.
- [ ] Compare screenshots with Figma and verify keyboard/mobile/zoom and navigation.

**Acceptance criteria**

- AC-05.1 About page and home teaser coherent but not identical/repetitive. No owner photo or replacement illustration.
- AC-05.2 Layout matches active Figma and remains readable on desktop/mobile; all links valid.
- AC-05.3 Copy marked draft until owner approval; no new claims about private life or interests without confirmation.

## Phase 6 — The Living Workspace: 3D module and animation

**Goal:** implement signature 3D loop without harming core performance. **Depends on:** P0 asset rights + P4 static hero contract. Parallel work allowed, separate scope.

### 6A. Feasibility spike

- [ ] Inspect original workspace reference and Figma static asset. Confirm permitted source and asset pipeline. Identify whether actual editable 3D models, character rig, materials and animation clips exist; do not assume a raster image is a rigged model.
- [ ] POC miniature scene: fixed orthographic/isometric camera, ivory clay materials, desk/computer/chair/books/coffee station, stylized character. Verify consistent scale, walkable space and lighting.
- [ ] POC rig/actions: seated coding → stand/stretch → walk to station → reach/grasp/drink → return → sit/coding. Verify hand/prop alignment, no floor penetration, foot sliding, teleport, camera jumps or major clipping. Decide whether rigged model, custom skeletal animation or another approved technique is feasible.
- [ ] Validate R3F/Three.js + Remotion compatibility and deterministic frame stepping; if another approach is needed (e.g. Blender-assisted assets/render), explain trade-off and obtain approval for material pipeline change. No paid assets/credits without approval.

### 6B. Render and media integration

- [ ] Implement full loop (approx 45s per PRD, adjust timing if visually appropriate). Start/end match. Render deterministic frames offline; export optimized WebM and MP4 fallback with appropriate encodings; generate static poster. Store source/render instructions and provenance, not excessive temporary render files in repo.
- [ ] Compare video poster and hero crop against approved Figma. Reserve dimensions. Load media without blocking hero text or navigation. Use muted/no audio, playsInline, loop, accessible pause/play; respect prefers-reduced-motion and user pause preference. Pause when out of view/tab hidden; handle autoplay rejection and unsupported media gracefully. No live WebGL engine in production home for pre-rendered clip.
- [ ] Measure file sizes and page/bundle performance. Proposed video budget ≤3 MB, adjust encoding/resolution; document any approved trade-off. Test slow network, offline asset error, mobile and reduced motion. No visible layout shift when switching poster/video.

**Acceptance criteria**

- AC-06.1 Original/authorized assets and render workflow documented, scene art direction matches The Living Workspace. No claim of completed animation before visual review.
- AC-06.2 Full routine loops naturally; user can stop motion, reduced-motion and error fallback work, no audio or disruptive motion.
- AC-06.3 Core routes work with video unavailable, base JS does not ship 3D renderer unnecessarily; measured performance impact documented.
- AC-06.4 If asset/rig/render blocked, report incomplete motion and keep approved poster. Owner explicitly decides static-only public launch or completes animation before release.

## Phase 7 — Content verification & publication

**Goal:** authentic engineering credibility and approved personal information. **Depends on:** P2; can overlap P3–P6.

- [ ] Inventory actual project repos/docs (owner-authorized access only). Start WalletX, Chatbot KKN UNDIP, FTTH Dashboard, InvestSense AI. For each, record factual evidence: actual contribution, implementation, architecture, challenges, trade-offs, tests/results, dates, permission for media and links. Do not infer from stack names or prior conversation alone.
- [ ] Draft English engineering narratives with actual screenshots/diagrams/codes as permitted. Distinguish team vs personal work, feature vs experiment, actual test vs plan. Remove secrets, proprietary data and real financial/chat identifiers. Rebuild diagrams from verified code; do not fake architecture or quantitative metrics.
- [ ] Verify experience organization/role/period and actual Problem/Solution/Outcome with owner/CV; training labels as agreed. Confirm related project links and permissions; no outcome claims without evidence.
- [ ] Review About, Now and hero copy with owner; verify public CV, social/email/contact destinations, dates. Do not publish phone/address or personal photo without consent. Confirm font/image license and asset manifest.
- [ ] Promote only verified/owner-approved drafts to published. Keep other projects excluded from production until ready. Ensure four featured projects published for release. Confirm title/description metadata, OG assets and sitemap correctness.

**Suggested evidence record per project (internal, not public)**

| Field | Evidence |
|---|---|
| Project identity and period | CV, repo history or owner confirmation |
| Personal contribution | commits/docs or owner confirmation |
| Challenge and solution | relevant source path, issue, test or design note |
| Outcome/metric | test log, measured result, accepted deliverable or honest qualitative description |
| Visuals/links | source path, permission, redaction and URL verification |
| Status | draft / verified / owner-approved / published |

**Acceptance criteria**

- AC-07.1 Four featured projects have approved, factual articles; archive includes only published content.
- AC-07.2 No fake metrics, unverified years, invented links, private company data, secrets or misleading screenshot. Content gaps documented.
- AC-07.3 Experience, About, Now and contact/CV approved and accurate. All external URLs checked where access allows, no dead CTAs.
- AC-07.4 Asset permissions/provenance recorded; draft and placeholder content excluded from public build.

## Phase 8 — Integrated QA and optimization

**Goal:** evidence-based production readiness. **Depends on:** P3–P7 (or owner-approved static launch exception).

### Automated test matrix

| ID | Test | Expected |
|---|---|---|
| T01 | Typecheck, lint, build | Clean production build; no suppressed errors |
| T02 | Unit/content validation | Unique slugs, order/grouping, drafts excluded, invalid refs rejected |
| T03 | Home navigation | Direct selected project, archive, About, valid contact/CV links |
| T04 | Archive | Published entries visible, clickable, no thumbnails, grouping correct |
| T05 | Article | Direct URL/refresh/back, valid metadata, visual/code/table rendering, unknown/draft 404 |
| T06 | Experience modal | Telkom and DBS correct content; close button/Escape/backdrop; focus restoration and scroll lock |
| T07 | Modal mobile | Readable and internally scrollable, keyboard/touch close, no page overflow |
| T08 | Responsive layout | 320/390/768/1024/1440px, no clipped copy, overlap, global overflow |
| T09 | About & Now | No photos/avatar, correct navigation, Now separate and data current |
| T10 | Media | Poster, play/pause, reduced motion, offscreen/hidden tab, error fallback |
| T11 | SEO & publishing | Published-only sitemap/routes, title/description/canonical, preview noindex |
| T12 | A11y & runtime | Keyboard/focus, contrast, semantic labels, no relevant console errors/failed requests |

- [ ] Run exact package scripts discovered in P0. Suggested interface if npm is actual manager: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, `npm run test:e2e`; adapt to existing scripts/manager, do not pretend these scripts exist before verification. Test production build with local production server as well as dev where practical.
- [ ] Playwright journeys on representative desktop/mobile; cross-browser Chromium, Firefox and WebKit where environment supports. Accessibility automation plus manual keyboard and zoom 200%. Verify touch targets, content headings, contrast, visible focus.
- [ ] Screenshot compare home, archive, WalletX, About and both overlay states at 390/1440 against actual Figma. Inspect intermediate widths. Record deviations and approval, not automated pixel-diff alone.
- [ ] Measure mobile lab Lighthouse and network/bundle/media size; aim for PRD targets (LCP/INP/CLS field goals; lab TBT where INP unavailable). Record device/network/cache and results; field p75 cannot be claimed from lab. Optimize fonts, critical assets, lazy media, hydration/bundle. Re-run affected tests.
- [ ] Validate no broken links, missing assets, unexpected errors, placeholder copy, exposed secrets, private info, or accidental draft pages. Review diff and content provenance.

**Acceptance criteria**

- AC-08.1 Required tests T01–T12 pass or narrowly documented owner-approved exception (not a hidden failure); no critical accessibility/security/navigation defects.
- AC-08.2 Visual comparison desktop/mobile accepted; content and design system consistent; no unresolved blocking overflow/contrast defects.
- AC-08.3 Performance/asset budget measured and target met or owner-approved trade-off with evidence; no invented Lighthouse score or field data.
- AC-08.4 Final test evidence, known limitations and release checklist available; no production changes without approval.

## Phase 9 — Release and handoff

**Goal:** authorized stable deployment. **Depends on:** P8 and owner release approval.

- [ ] Confirm production origin and existing Vercel setup, deployment authorization, build/output settings, preview noindex and no secret requirements unless justified. Do not create new service/project/domain or alter DNS without explicit consent.
- [ ] Verify owner accepts final design screenshots, content and animation/static-only exception. Ensure correct public CV and links; no placeholders. Confirm rollback option using existing deployment/version history if available.
- [ ] With explicit permission, commit/push/deploy as separately authorized; account for automatic deploy on push. Verify deployed URL with smoke test for all routes, modal and media; confirm canonical/sitemap/robots and no runtime errors.
- [ ] Deliver summary, actual test commands/results, Figma mapping/screenshots, asset/license record, known limitations, content update guide and next steps. Do not claim deployment if not performed.

**Acceptance criteria**

- AC-09.1 Owner approval recorded; release checks pass; actual public URL verified if deployment authorized.
- AC-09.2 Content maintenance instructions explain add/edit MDX, metadata, status/featured order, experience/Now update, image permission and validate/build.
- AC-09.3 No unresolved critical blocker or accidental production side effect; final report clearly separates completed, pending and optional future work.

## 10. Priority and release gates

| Milestone | Required phases | Definition |
|---|---|---|
| Design freeze | P0 | Active Figma frames and tokens/asset rights audited; material gaps resolved |
| Core preview | P1A–P5 | All core routes, static hero, modal, responsive components and draft-safe content architecture |
| Content ready | P7 | Four featured articles and approved copy; all public links valid |
| Animation ready | P6 | Approved loop and fallback; or explicit static-only launch exception |
| Release candidate | P8 | Evidence-based QA, accessibility, performance and visual comparison |
| Public release | P9 | Owner authorizes deployment and actual smoke test passes |

## 11. Risks & mitigation

| Risk | Mitigation |
|---|---|
| Existing repository differs from proposed stack | Audit first, reuse compatible setup, no unapproved migration |
| Figma stale duplicates or inconsistent styles | Active frame IDs from PRD, final screenshot/token review, document precedence |
| Missing/uncertain project content | Draft-only previews, evidence gathering, publish after owner approval |
| Confidential internship or financial screenshots | Redact or omit; verify permission; no invented substitute |
| Missing font license / actual 3D assets | Asset audit, approved fallback, separate POC and owner decision |
| Animation bloats load or rig complexity | Pre-rendered media, static poster, isolate pipeline, benchmark and optimize |
| Modal accessibility regression | Accessible primitive/custom styling; keyboard, focus, mobile and scroll tests |
| Coding agent scope creep | AGENTS.md, phase-specific acceptance criteria, no extra pages/features |
| Deployment side effects | No commit/push/deploy without authorization, release checklist and rollback plan |

## 12. Starting prompt for coding agent

> Read PRD.md, AGENTS.md and IMPLEMENTATION_PLAN.md in full. Begin with Phase 0 only: inspect the current repository, verify the active Figma V3 source frames, extract design tokens and asset requirements, identify content gaps, and report the existing scripts/test baseline. Do not redesign, scaffold a replacement repo, edit Figma, commit, push, or deploy. Present the baseline, blockers, proposed implementation choices and acceptance criteria evidence. Wait for my instruction before beginning Phase 1A if I have only authorized Phase 0.

If owner explicitly authorizes the complete implementation, use phase gates in order and report actual progress; do not stop for trivial choices or promise unattended future work. Raise material product/design/content/security decisions when needed. All tasks above are planned, not completed.

## Phase 1A acceptance and Phase 1B implementation record

- Phase 1A: accepted with conditions. Production origin and social preview image remain unverified; seven legacy lint warnings and three moderate development-only npm audit findings remain open.
- Phase 1B: implemented an isolated, server-rendered V3 shell and scoped semantic tokens. The legacy homepage is not wrapped or restyled. The `/shell-preview` fixture returns 404 in production and is not included in a sitemap. It is a development fixture, not a completed portfolio page.
- AC-01.1: header and contact/footer were compared visually to active Figma nodes 26:90, 27:90, 26:250 and 27:230. Screenshots at 390 and 1440 are in `artifacts/phase-1b/`. Tablet layout is an interpolation because no tablet frame was approved; pixel-perfect fidelity is not claimed.
- AC-01.2: Chromium shell tests passed at 320, 390, 768, 1024, 1440 and 1920 pixels. Future `/projects`, `/about` and `/#now` targets require later integration; the preview asserts destinations, not availability. Existing CV path was verified locally after correcting its filesystem filename casing. The legacy smoke suite passed on desktop and mobile.
- AC-01.3: Manrope, Instrument Sans and IBM Plex Mono computed families verified in Chromium. Five font files remain available; root preload references reduced from five to zero. Production HTML has zero font preload links. Font transfers, layout shift and LCP were not measured; no performance improvement is claimed. Focus and reduced-motion styles are present; further accessibility and zoom/contrast review remains necessary.
- AC-01.4: typecheck and production build passed; lint passed with seven pre-existing warnings; production npm audit reported zero vulnerabilities and full audit reported three moderate development findings. Six shell and four legacy browser tests passed. Preview production response was 404, CV response 200. No commit, push or deployment was performed.
- Remaining: integrate shell only when V3 pages replace corresponding legacy surfaces; verify target anchors/routes and public contact destinations, actual font transfer/CLS, reduced-motion and zoom behavior, contrast, cross-browser testing, production origin and social image. Full release and visual approval remain later gates.

## Phase 1B closure and Phase 2 progress

- Phase 1B accepted: F01 gutter now measures 24/342px at 390px and 96/1248px at 1440px; F02 legacy scrollbar styles are scoped away from V3. Six shell viewport tests, four legacy smoke tests, typecheck, lint and build passed. Evidence: `artifacts/phase-1b-closure/`. Future navigation and release checks remain deferred as above.
- Phase 2: `src/content/projects.ts` is the metadata source. Four approved featured targets are draft only; public selectors exclude drafts. `validate:content` runs before build and checks slugs, statuses, years, featured order, local article/assets, URLs and relationships. Experience relationships are validated separately. Trusted local MDX uses `@next/mdx` 16.4.6, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`; `tsx` runs validation and Node unit tests. Article fixture is a development-only route and production returns 404.
- AC-02.1 / AC-02.2: typed draft registry, selectors and publication validation implemented; no published projects or final routes exist. Public loader is prepared but has not been exercised with an approved published article; this remains a Phase 3 integration gate.
- AC-02.3: article primitives and development MDX fixture render in Chromium at 390/1440, with local code/table scrolling. Figma components 44:89, 44:96, 44:103, 44:110, 44:117 and 45:90 inspected for properties; no final WalletX claims or confidential screenshots published. Visual and cross-browser acceptance remains pending.
- AC-02.4: unit tests, build, legacy and shell/fixture browser tests pass; production audit reports zero vulnerabilities and full audit retains three moderate development findings. Seven legacy lint warnings remain. `CONTENT_INVENTORY.md` records evidence gaps and asset permissions. No Phase 3 route, commit, push or deploy.

## Phase 2 targeted remediation

- F01: the server-only public loader shares its actual import and published-selection path with an isolated development harness. Synthetic published MDX renders in Next; draft, unknown, invalid slug, missing reference and missing module paths are rejected. The four real projects remain draft. Production `/loader-preview` and query variant return 404; targeted client-chunk marker scan found no synthetic marker. Nine browser tests pass. Fixture is never registered in public project data.
- F02: `EditorialQuestion` matches Figma 44:111/114: Manrope 600, 26/35 desktop and 23/31 mobile, olive, muted supporting text 14/22, 16px gap and rule border. Browser screenshots in `artifacts/phase-2-remediation/`; generic blockquotes remain separate.
- F03: two unverified screenshots moved from `public/images` to ignored `private-evidence/phase-2/`; legacy consumers now use a neutral local placeholder. Old URLs return 404 in local production; original tracked files remain in Git history and possibly prior deployments. Owner permission/redaction and review of other assets remain release gates. Details in `CONTENT_INVENTORY.md`.
- AC-02.1–02.4: technical foundation, validation, synthetic MDX loading and responsive question tested; all real content remains draft. Typecheck, lint, validation, unit, build, nine shell/MDX/loader and four legacy tests pass; production audit zero, full audit three existing moderate development findings. Final content approval, cross-browser accessibility and route/sitemap integration remain later gates. No Phase 3, commit, push or deploy.

## Phase 3 — Projects and article routes implementation record

- Phase 2 accepted with conditions. `/projects` is a server-rendered editorial archive with a truthful empty state until real projects are published. `/projects/[slug]` uses the published selector, server-only MDX loader, `generateStaticParams`, `dynamicParams = false`, and `notFound`; unknown/draft slugs return 404. Metadata comes from the same published registry. No actual project status changed.
- Sitemap uses `SITE_ORIGIN` only when explicitly configured with the verified origin; absent an origin it returns an empty sitemap. It includes only `/`, `/projects`, and published project slugs. Canonical URL and social preview image remain release requirements. An isolated temporary copy with synthetic registry and loopback `SITE_ORIGIN` produced and rendered two real static detail routes, confirmed metadata, sitemap and 404 protection. The normal production build was rebuilt using the original registry.
- AC-04.1 and AC-04.2: archive/detail share shell, responsive editorial layout and MDX article components; reference geometry and text styles inspected in active Figma nodes 43:90, 43:177, 45:94 and 45:218. Development and production-isolated screenshots are under `artifacts/phase-3/`. Figure, role, technologies and related links appear only when supplied; no real project figures or fabricated claims are published.
- AC-04.3 and AC-04.4: unit, loader, shell, MDX, production empty-state, legacy and isolated synthetic published-route checks passed. Chromium checks cover 320–1920px, with no global overflow in tested fixtures. Full WCAG/cross-browser and final real-content visual approval remain pending. Production audit zero; full audit three documented moderate dev findings; seven existing lint warnings remain.
- Content gaps and unverified archive candidates are recorded in `CONTENT_INVENTORY.md`; private evidence remains outside public. No Phase 4, commit, push or deploy.

## Phase 3 closure

- F01–F03: archive year heading now follows the 75px reference without fixed height; intro and description widths capped at 560/680px, `ProjectEntry` owns its Instrument Sans family, figure gap and article end hierarchy corrected. Browser assertions verify heading geometry and entry font both inside and outside the archive. Screenshots: `artifacts/phase-3-closure/`.
- F04: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/isolated-phase3.ps1 -Install` creates a separate temporary workspace, rejects reparse points and overlapping workspace paths, installs from lockfile without junctions, validates and builds a synthetic registry. Omit `-Install` for setup only. It does not automatically clean up; verify resolved paths and reparse points before manually removing any temporary directory. Successful isolated build and route verification completed, followed by a normal production build.
- Closure evidence: 15 shell/article/loader/route tests, 6 production smoke tests, unit tests, content validation, typecheck, lint and production build passed. Seven legacy lint warnings remain. Existing draft/asset and origin/content release conditions remain. Next smooth-scroll advisory remains documented for targeted navigation verification during homepage integration.

## Phase 4 — homepage and experience modal implementation

- The `/` route now renders the editorial shell, hero, temporary Living Workspace fallback, selected-projects section, experience list, About and Now. Featured entries reuse the published-project selector and `ProjectEntry`; the real registry still contains no published projects. Home and dialog previews are development-only and return 404 in production. The prior homepage source is retained; its smoke tests are retired because the root route no longer renders that interface.
- Experience dialogs use Radix Dialog 1.3.1 (MIT), with keyboard dismissal, focus restoration, scroll lock and a styled overlay. The two existing entries show their available role and period metadata; unapproved narratives are excluded until published and validated. DBS is identified as training. Published related-project links are filtered against published projects. Now entries are likewise draft-gated. Synthetic narratives and projects are used only in isolated tests.
- Active Figma references inspected: home 26:105, 27:104, 26:207, 27:198, 26:228, 27:217, 80:151 and 80:198; modal 104:138, 104:256, 104:166 and 104:287. Screenshots and synthetic published-project evidence are in `artifacts/phase-4/`. The neutral hero fallback, short About copy, empty Now and projects sections, and compact empty dialogs differ materially from populated reference frames; exact visual acceptance is pending approved content and assets.
- Chromium checks cover home at 320, 390, 768, 1024, 1440 and 1920px, plus keyboard, focus trap/restoration, backdrop and internal dialog scrolling. An isolated production build verified synthetic published project ordering at 390 and 1440px; these records are absent from the real registry. Production smoke verifies the new homepage and archive. Direct browser verification of a published experience linking to a published project, cross-browser/zoom/contrast review, real-content visual comparison, font transfers, CLS and LCP remain outstanding. The smooth-scroll advisory also remains open.
- Final checks: `npm run typecheck`, `npm run lint`, `npm run test:unit` (4 tests), `npm run build`, production Playwright smoke (4 tests), and the Playwright shell suite (23 tests) passed. Chromium initially timed out creating pages inside the sandbox; both browser suites passed when rerun outside it. Lint retains seven pre-existing legacy warnings. Full acceptance and release remain conditional on the outstanding evidence, approved Living Workspace asset and owner-approved narratives, projects and Now content. No Phase 5, commit, push or deployment was performed.

## Phase 4 targeted remediation

- F01: shared editorial token definitions now also apply to the Radix portal content. Close and related links use the same visible semantic focus outline. Keyboard assertions check resolved token, outline width, style and color; populated Chromium verification covers both dialogs at six widths. Olive on canvas is approximately 6.8:1.
- F02–F04: corrected Experience name and period typography, row spacing and divider; Selected Projects heading spacing/copy and mobile hero greeting/context; About location uses a single node in the statement column on desktop and follows narrative on mobile. F05 modal metadata spans the mobile width, label/period typography and 48px close target corrected, and backdrop matches the reference. F07 root declares smooth scrolling to Next.
- F06 partially addressed: Now entries have 16px spacing. Distinct metadata/supporting-text data model and Plex treatment remain deferred until approved Now content is defined; no activities invented. The short About narrative, temporary hero visual and synthetic-content lengths limit populated visual fidelity; final content and asset approval remain Phase 6/7 gates.
- Actual populated isolated production build exercised four synthetic featured projects, both narratives and related links, Now and neutral media; separate physical dependencies were installed without links. Screenshots and computed styles are in `artifacts/phase-4-remediation/`, with previous Figma comparison in `artifacts/phase-4-review/compare.html`. Chromium checked 320, 390, 768, 1024, 1440 and 1920, keyboard trap/restore, Escape, backdrop, scroll lock, reduced motion and related navigation. Normal production was rebuilt from the original four draft projects.
- Checks: dependency tree, typecheck, lint (7 existing warnings), content validation, 4 unit tests, production build, 4 production smoke tests and 23 shell/article/loader tests passed; after adding related-link focus coverage, both targeted dialog tests passed. Production npm audit: 0 vulnerabilities; full audit: 3 moderate development findings. `git diff --check` passed with line-ending notices.
- AC-03.1–03.4: implementation criteria pass for exercised layouts and interactions; approved final content remains pending. AC-03.5: browser and reference evidence reviewed with limitations above. **Phase 4 ready with conditions** for Phase 5; native zoom, cross-browser, full accessibility/performance checks, real content and asset permissions remain later gates. No Phase 5, commit, push or deploy.

## Pre-release SEO and repo hygiene

- `src/lib/site.ts` is the single configuration point: `SITE_ORIGIN` (read by `configuredOrigin()`; no made-up domain), shared `pageMetadata()` (title, description, canonical, Open Graph, `summary_large_image`) and the og:image (`/media/og-image.jpg`, 1200×630, generated by `artifacts/og/make-og.mjs`). Without `SITE_ORIGIN` outside `next dev`, canonical, og:url, og:image, robots sitemap line and sitemap entries are omitted.
- **About is temporarily `noindex` and out of the sitemap** while its text is not final: `ABOUT_INDEXABLE = false` in `src/lib/site.ts`. To reverse, set it to `true` after the owner approves the About copy; it restores the sitemap entry and removes `noindex`. `/about` stays crawlable on purpose, so the directive is seen.
- `src/app/robots.ts` allows all public pages and points to the sitemap when the origin is set.
- `.gitignore` now ignores `/artifacts/`, `/tools/living-workspace/out/` and `/tools/living-workspace/node_modules/` (`/private-evidence/` already was). Files already tracked under `artifacts/` stay tracked until the owner decides to untrack them.

- Unused files moved (not deleted) from `public/` to `private-evidence/unused-public/` (git-ignored): `images/steven.jpg`, `images/steven.jpeg` (owner photos, not allowed on the site) and `images/icare/ICARE-1..3.JPG` (5.4–6.5 MB each, no references in the repo). **When the ICARE article is written, restore the ICARE photos in an optimized form** (resized, compressed, with alt text and an approved source), not the original files.

## Living Workspace v6 — as-built record (December 2026)

- Loop **24 s** (720 frames, 30 fps; supersedes the ≈45 s planning target in PRD §8 / DESIGN §8.1). Story beats keep their order; a smooth time warp (`STRETCH` in `tools/living-workspace/src/scene/timeline.ts`) gives fast actions more frames and shortens typing to ≈4 s.
- Pipeline: `node scripts/render-frames.mjs LivingWorkspace2x out/seq-2x` (2400×2000 master, ≈3–12 min on the dev machine) → `scripts/encode-final.sh out/seq-2x out/final 17 24 20 31` (lanczos downscale; x264 + 2-pass VP9, BT.709) → posters from frame 0 of the 1200×1000 downscale (WebP q88, JPEG q90; v7: q80 / q84). QA: `scripts/check.ts v3`, `scripts/pose-jumps.ts`, `scripts/base-support.ts`, `scripts/motion-check.py` (now also flags one-frame motion steps and still stretches), `scripts/video-quality.py`, `scripts/banding-check.py`, `scripts/background-check.py`.
- Delivered files (`public/media/`): `living-workspace.webm` 923,686 B and `.mp4` 1,200,932 B (1200×1000, desktop); `living-workspace-small.webm` 385,734 B and `.mp4` 435,855 B (720×600, `(max-width: 767px)`); posters `.webp` 28,622 B and `.jpg` 66,655 B. All within the ≤3 MB budget. v5 files are backed up in `private-evidence/living-workspace-v5/`.
- Player: no autoplay with reduced motion, Save-Data or a 3G-or-slower connection (the button still plays); the Play/Pause control is hidden (space kept) before hydration, without JavaScript and after a video failure; a failed poster shows the canvas colour with its alt text kept; the control border uses `--editorial-muted` (≥ 3:1).

## Living Workspace v7 — props record (December 2026)

- Props added (`tools/living-workspace/src/scene/Props.tsx`, positions in `PROPS` in `layout.ts`): desk lamp, open lined notebook with a red ribbon (the only red marker), olive desk mat under keyboard and mouse, two sticky notes on the monitor corner, small snake plant at the desk's far end, tray with jar and cup on the cabinet, rug with an olive border under the chair, floor plant in the front corner. Same matte clay, bevels and contact shadows as the set; colours are V5 tokens or clay variants of them (`PALETTE` in `clay.tsx`). Camera, stage ratio, character and story are unchanged. Leaves sway slowly on periods that divide 720 frames, so the seam stays invisible.
- `scripts/check.ts` tests every prop against body, hands, chair and cup over the whole loop (`[props]` line); the floor plant is kept below the arm path, and its leaves stay ≥ 5.8 cm off the desk face.
- Same pipeline and CRF as v6 (`encode-final.sh … 17 24 20 31`); posters are now WebP q80 and JPEG q84, so the richer frame 0 keeps the v6 poster weight (LCP on slow 4G must not grow).
- Delivered files (`public/media/`): `living-workspace.webm` 1,153,278 B and `.mp4` 1,337,012 B; `living-workspace-small.webm` 459,038 B and `.mp4` 481,066 B; posters `.webp` 27,616 B and `.jpg` 66,167 B. Budgets: desktop ≤ 1.8 MB per format, phone ≤ 0.7 MB. v6 files are backed up in `private-evidence/living-workspace-v6/`.
- Tests added in `tests/shell/workspace.spec.ts`: poster equals video frame 0 (fails with a stale poster), axe scoped to `.workspace` (poster and playing, 390/1440), no overflow and a 6:5 stage at 320/768/1024.
