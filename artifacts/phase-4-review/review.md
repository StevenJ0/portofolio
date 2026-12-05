# Independent Phase 4 review — 3 December 2026

## A. Executive summary

**Verdict: CHANGES REQUIRED.** Foundation and publication boundaries work. One reproduced keyboard accessibility defect prevents acceptance: Close has no visible focus indicator inside the dialog portal. Several bounded visual corrections are also needed. No architecture rewrite is required. Missing animation, approved articles, personal narratives and the dedicated About page are future-phase dependencies, not the reason for this verdict.

Read-only review of product source, dependencies, Figma and project documentation. Only review artifacts were added. Existing dirty worktree preserved. No commit, push, deployment or Phase 5 work. Scope is a small static portfolio; no service-load assumptions are needed.

Evidence includes actual production rendering with four synthetic featured projects, both real experience metadata records carrying explicitly synthetic narratives, published related links, synthetic Now entries and a neutral 600×500 test asset. The actual HomePage, ProjectEntry and ExperienceList are used. Only isolated content files and the isolated poster prop were changed. About remains the existing short public paragraph: no personal narrative was invented, and full populated About typography remains a later content check.

## B. Phase 3 closure verification

| Finding | Result | Evidence |
|---|---|---|
| F01 year spacing and widths | PASS | projects.css year block = 24+22+12+1+16 = 75px; intro 560px, descriptions 680px. Browser assertion passes at all six widths. |
| F02 reusable ProjectEntry font | PASS | Component owns Instrument Sans; test clones an entry outside archive and checks both computed families. Populated actual homepage also uses Instrument. |
| F03 figure/end navigation | PASS, targeted | project-hero margin 40px before/after; end rule and 26/35 desktop, 23/31 mobile; technologies 13/22 Plex regular. Article/route regression suite passes. No new full WalletX visual certification. |
| F04 isolated workflow | PASS for exercised subprocess workflow | Guarded unique temp workspace, no dependency sharing, fresh npm ci --ignore-scripts, separate successful Next production builds. No cleanup attempted. |

Inspected scripts/isolated-phase3.ps1 before execution: resolves root/TEMP, checks reparse ancestors, rejects overlapping paths, rejects linked source descendants and existing node_modules, allowlists copied roots/config files. Copies no root .env or private-evidence. Random GUID plus failing creation on an existing directory establishes a fresh workspace. Main and temporary node_modules have Directory attributes, no ReparsePoint. fsutil hardlink list on each React index.js returned only its own file, on separate volumes. No junction, symbolic link or hard link was created. Independent npm ci populated physical dependencies; main dependency tree remained valid.

Workspace used: C:/Users/TUF GAMING/AppData/Local/Temp/portfolio-isolated-1ed9b528fd6f4330b83ec2026b27de60. It is retained; never recursively remove it without rechecking resolved containment and reparse points. SITE_ORIGIN was process-local loopback, NODE_OPTIONS removed for initial isolated install/build; no env file changed. Script does not restore environment variables if invoked in the caller's PowerShell process: use the documented separate powershell -File invocation. This review used separate child commands. No destructive failure reproduction.

The first expanded review fixture collided with the setup script's two synthetic featuredOrder values. Validation correctly stopped the build. Those two setup records were removed from the isolated copy; final populated build has exactly four published synthetic records and four unchanged real drafts. Reproduction helper prepare.mjs includes that removal. This was a review-fixture correction, not a product defect.

## C. Full homepage design fidelity

Actual Figma screenshots: 26:89,27:89,104:138,104:256,104:166,104:287. Layer contexts additionally inspected for hero 26:105/27:104, Selected Projects 42:320/42:485 and 26:133, Experience 26:207/27:198, About 26:228 and Now 80:151. No archived prototype used as requirements; prototype URLs inside exported layer context are not implementation destinations.

Order is correct: header, hero, quick context, Selected Projects, Experience, About, Now, contact, footer. Warm canvas, forest titles, olive emphasis, restrained rules and mixed font roles preserve the approved direction. No cards, thumbnails, badges, portrait or extra pages.

Desktop shell measured 1248px at x96; mobile 342px at x24. Hero desktop height610, media600×500 and gap48 match. About widths456/624 with168 gap match. Experience columns360/824 with64 gap match. Differences independent of content length: selected-heading padding missing; experience hierarchy and divider count differ; About location is in the wrong desktop column; modal header roles/period/labels differ. See O. Whole-page heights differ because synthetic descriptions are longer and About/Now copy is shorter; those heights are not treated as defects.

## D. Hero and Living Workspace

Name64/72 desktop,42/49 mobile; role27/38 and23/33; description17/27. Correct CTA destinations and deliberate external new tabs. At320 the name naturally wraps to three lines without global overflow. Desktop two-column and mobile stacking work.

Neutral fallback is intentional and acceptable for this phase. A supplied600×500 image renders600×500 desktop and342×285 mobile, with caption. Existing fallback reserves500px desktop/290px mobile; no animation or rendering engine. Actual HomePage currently has no poster configuration source; wiring a verified poster is a small future callsite change, demonstrated in the isolated copy. No measured CLS/LCP claim. Mobile greeting remains19/30 instead of Figma17/27, identity gaps16 rather than12, quick context introduces a divider absent from mobile hero reference; minor corrections recorded with F03.

## E. Selected Projects

Uses featuredProjects(projects), ascending featuredOrder, ProjectEntry and direct article anchors. Four clearly synthetic titles/descriptions render in the intended order at all six widths; published related navigation reaches actual statically generated MDX routes. Instrument24/32 desktop and22/29 mobile, description16/26, max680px are correct. Empty normal production is truthful and safe. Four approved real projects remain a Phase7/release requirement. Support line differs from approved wording, and heading spacing differs (F03).

## F. Experience section

Both organizations/roles/periods appear, DBS explicitly says Training. Native buttons activate with Enter; correct organization dialog opens repeatedly and switching Telkom→DBS has no stale text. Desktop date is right aligned; mobile date follows role. Organization is20/28 at both sizes, date16/26 and two bottom rules, contrary to reference24/32 or22/29, date14/22 medium and one intervening rule (F02).

## G. Modal visual and accessibility review

Semantic labelled dialog, initial Close focus, Tab/Shift+Tab cycling with a real related link, Escape, Close, focus restoration, repeated opening, desktop outside click, background pointer prevention and scroll-lock state all pass. Entire panel scrolls internally; 320px-high windows keep the close control initially reachable and long content scrollable. Fullscreen mobile uses100dvh, radius0 and safe-area padding. Desktop width704, padding40/48, radius4 and112+24+472 narrative columns match. Synthetic content-driven height about648px is legitimate; no fixed588px requirement imposed.

**FAIL visible keyboard focus:** focus-visible=true on Close while computed outline is `3px none rgb(40, 40, 34)` and --editorial-focus is empty. Other control behavior passing does not satisfy focus visibility. Tests asserting toBeFocused do not detect this defect (F01).

Role and period are inside the title/Close flex column: mobile DBS role wraps despite reference full-width role underneath the title row. Period16/26 instead of14/22, label weight400 instead of500; backdrop alpha.85 reveals page text while active Figma screenshot is solid charcoal (F05). Do not force fixed header height. Header/footer sticky behavior is not required; scroll accessibility passed. Hardware safe-area/notch and native mobile browsers are not certified.

Published related link navigation closes the modal through document navigation and reaches correct article. Returning/forward navigation works. Second isolated production variant proves a published DBS narrative hides its draft project link; Telkom draft sentinel absent from HTML/RSC/client chunks. A missing related target is rejected by validateExperiences before publication; it cannot produce a broken public link in a valid build.

## H. About and Now

Correct statement, Instrument, olive italic,42/50 and32/39, desktop asymmetry and mobile stack. No portrait. More about me targets/about, whose availability belongs to Phase5. Location placement is incorrect on desktop (F04). About content is hardcoded short paragraph; final approved paragraphs are not represented by the synthetic test and need later population review. This is disclosed, not a demand to fabricate content.

Now draft gate and honest empty state work. Synthetic published entries render. The string-array model has no distinct supporting paragraph/metadata roles; paragraph spacing is0 and all entries muted. It cannot reproduce the observed16px vertical gap and Plex metadata treatment without a rendering/schema change (F06). No actual activity was published or inferred from the date.

## I. Legacy replacement and architecture

Root has one App Router owner: app/page.tsx→server HomePage→SiteShell. No legacy locale provider, duplicate banner/footer or entire-page client boundary. Only ExperienceList is interactive. Project registry stays server-side, and home sanitizes narrative props by status before client serialization. Portal token inheritance is the bounded exception identified in F01. Legacy scrollbar rules are scoped away from pages containing.editorial.

Retirement candidates, preserved in this review: app/legacy-home.tsx, views/landingPage, views/section/{aboutme,experience,projectExperience,contact}, animation/multiLanguage, LocaleContext, locales, retired legacy tests and Pages _app compatibility code. Framer Motion/react-icons are referenced by those legacy modules, not new home components; audit usage across the repo before a separately authorized removal. Existing Pages API routes remain earlier foundation debt; no new Phase4 API was added.

Seven lint warnings are all in the legacy import graph: multiLanguage:63 effect dependency; landingPage:1 unused useMemo and169 img; aboutme:209 img; projectExperience:226,276,344 img. None is in active V3 homepage code. Original localized content remains preserved. Retired locale/card smoke tests are replaced by meaningful V3 section, anchor, modal and publication assertions, not deleted to make incompatible tests green.

## J. Responsive and accessibility results

Production synthetic checks:320,390,768,1024,1440,1920 widths; no document horizontal overflow in exercised content. Real empty production checks and development shell suite also pass. One H1, shared landmarks, headings, native controls and skip-to-main focus verified. F01 remains a material keyboard defect despite passing focus-trap behavior.

Computed colors on actual canvas: ink13.48:1, muted5.68:1, olive6.80:1, forest11.31:1. All sampled normal text combinations exceed4.5:1. This is targeted contrast checking, not full WCAG compliance. Reduced-motion emulation gives auto scroll and no modal animation. Native zoom, assistive technology, forced colors, hardware safe areas and cross-browser testing remain NOT RUN/Phase8. No new runtime page errors observed; smooth-scroll advisory persists.

## K. Navigation and font performance

Work/Experience/About/Now anchors, Selected work, archive link, résumé200, back-to-top, hash back/forward and article back/forward checked. Dedicated/about remains deferred. Smooth-scroll warning reproduced; root html lacks data-scroll-behavior=smooth while global CSS sets smooth (F07).

Cold separate Chromium contexts, unthrottled localhost production: Manrope164700 decoded/69160 transferred bytes, Instrument regular194336/113081 and italic202128/121601. All three used on homepage; no Plex downloaded without metadata/code. About italic contributes to below-fold font loading; no clearly unused homepage font request found. No font preload links introduced. No LCP/CLS improvement or final performance verdict asserted.

## L. Publication and asset safety

Normal production rebuilt after isolated variants: four real projects remain draft, empty selected list/archive, empty sitemap while verified origin absent. No synthetic markers in normal HTML/RSC/client chunks. Draft sentinel test on isolated copy passes HTML/RSC/chunk scan. Six development previews404, draft WalletX404, both restricted old screenshot paths404. Private evidence never copied into test assets/artifacts. Public asset permission inventory remains a release requirement; this review does not certify every old image under public.

## M. Quality gates and test quality

| Command/check | Result |
|---|---|
| npm.cmd ls --all | PASS, exit0; optional platform peers not treated as missing runtime dependencies |
| npm.cmd run typecheck | PASS |
| npm.cmd run lint | PASS,7 legacy warnings, including final artifact-inclusive run |
| npm.cmd run validate:content | PASS,4 original projects |
| npm.cmd run test:unit | PASS,4 tests |
| npm.cmd run build | PASS, normal production rebuilt after isolated testing |
| Playwright production --workers=2 --output=artifacts/phase-4-review/normal-production | PASS,4 tests,15.4s |
| Playwright shell config --workers=2 --output=artifacts/phase-4-review/dev-suite | PASS,23 tests,21.9s; includes projects/article/loader regression |
| node artifacts/phase-4-review/browser.mjs | PASS, six-width populated production flows; visible-focus defect recorded as measured evidence |
| node artifacts/phase-4-review/boundary.mjs | PASS,draft narrative/link/route boundaries |
| npx.cmd tsx artifacts/phase-4-review/missing-target.ts | PASS,unknown related target rejected |
| node artifacts/phase-4-review/normal.mjs | PASS,normal publication,anchors/history,skip and sampled contrast |
| npm.cmd audit --omit=dev --json | PASS,0 vulnerabilities |
| npm.cmd audit --json | Known risk,exit1,3 moderate development dependencies:glob,minimatch,sucrase;0 high/critical |
| git diff --check | PASS,existing line-ending notices |

Initial npm audit network attempts in sandbox were unavailable; successful registry audit was rerun outside sandbox. Chromium used the previously established outside-sandbox execution path. No dependency changes. Test helpers' first iterations needed waiting for asynchronous Radix focus restoration rather than immediate assertions; final checks use awaited focus expectations. Product tests were not weakened.

Existing tests are meaningful but incomplete: no visible-focus CSS assertion, short placeholders dominate public-home tests, synthetic dialog fixture has no related anchor, two-project populated evidence was insufficient. This review adds isolated four-project/full-narrative/real-link checks. Add one regression for F01 in remediation; do not mirror CSS wholesale or force reference heights. Comprehensive automated accessibility audit NOT RUN.

## N. Visual evidence

Open [side-by-side comparisons](compare.html). Figma whole-home exports are connector-downscaled542×1024 and110×1024; compare structure and inspect stored layer properties rather than claiming pixel parity. Modal references and actual screenshots are separate. Actual modal captures show keyboard-opened dialogs; scroll/focus state can affect vertical position in the mobile frame.

- Populated production:populated-home-{1440,390}.png, populated-hero-{1440,390}.png, populated-selected-{1440,390}.png.
- Both complete narratives:telkom-{1440,390}.png and dbs-{1440,390}.png.
- About/Now:populated-about-{1440,390}.png and populated-now-{1440,390}.png; About intentionally retains existing short text.
- Normal production screenshots:normal-production/home-*/home-*.png and telkom/dbs screenshots.
- browser-results.json, boundary-results.json, normal-results.json contain measurements; audit-production.json and audit-full.json contain actual registry results. Development regression screenshots in dev-suite/.

## O. Findings by severity

### F01 — P1 — Accessibility — Close loses visible keyboard focus

Location:src/styles/home.css:23; src/components/home/experience.tsx:10; tokens in src/styles/editorial.css:1. Actual: keyboard Enter opens dialog, Close matches:focus-visible, outline-style none. Expected: visible focus on initial and repeated keyboard navigation. Evidence:browser-results.json dialogs[*].focusVisible=true, focusToken empty, outline none; telkom/dbs screenshots. Impact: keyboard user cannot see which control is active. Root cause: portal is outside.editorial token ancestor; invalid var invalidates outline. Fix: make semantic tokens available to portal content or give focus rule a valid scoped token/fallback, and assert visible outline after keyboard open and Tab return. **Blocks Phase5: yes.**

### F02 — P2 — Visual hierarchy — Experience rows use smaller names and oversized dates

Location:src/styles/home.css:19,21,22,47. Actual:20/28 organization all widths,16/26 regular period,flex16 gap on mobile, border after each record. Expected:Figma26:207/27:198 organization24/32 desktop,22/29 mobile,period14/22 medium,8px internal rhythm and only intervening divider. Evidence:stored Figma contexts, browser-results.json, populated-home screenshots. Impact: weaker organization hierarchy and extra closing rule; rows do not preserve approved editorial proportions. Fix:restore measured type/weights/gaps and divider ownership. **Blocks Phase5: yes for Phase4 visual acceptance; small targeted correction.**

### F03 — P2 — Visual rhythm — Selected heading and mobile introduction spacing drift

Location:src/styles/home.css:3,10,13,47; src/components/home/home.tsx:18. Actual:Selected header has no vertical padding and12px gap; mobile greeting19/30, identity16px gaps; quick context separate bordered block. Expected:26:133 heading24px top/bottom and8px gap;27:104 greeting17/27 muted,12px identity gaps and prior-experience line in hero's mobile composition. Approved support line is “A few projects, and the problems behind them.” Actual support copy differs. Evidence:figma contexts and populated screenshots. Impact: heading block72px instead of116px desktop and shifted vertical rhythm independent of synthetic text. Fix:restore section header and mobile hero grouping/spacing from active references, preserve fallback. **Blocks Phase5: yes for visual acceptance.**

### F04 — P2 — Composition — About location placed under right narrative on desktop

Location:src/components/home/home.tsx:23; src/styles/home.css:38,42. Actual:location x720 in right624px column. Expected:26:228 location beneath statement in left456px column; mobile location stays last. Evidence:browser-results.json coordinates and populated-about-1440.png versus Figma. Impact:loses intended personal-statement grouping even with final narratives supplied. Fix:single semantic location node with responsive grid placement; keep mobile reading order. **Blocks Phase5: yes for visual acceptance.**

### F05 — P2 — Modal hierarchy — Metadata column and backdrop differ

Location:src/components/home/experience.tsx:10; src/styles/home.css:24,28,29,33. Actual:role/period confined beside Close, DBS mobile role wraps; period16/26 regular,label400,Close height about42 instead of48; backdrop.85 shows page text. Expected:mobile role/period span342px below title/Close row,period14/22 medium,label500,48px Close target,solid charcoal reference. Evidence:104:256/287 contexts and dbs-390.png;104:138 screenshot versus telkom-1440.png. Impact:metadata competes with narrative and mobile header grows unnecessarily; background remains visually busy. Fix:separate identity row from role/period,restore styles/control target and reference backdrop treatment; no fixed header height. **Blocks Phase5: no independent functional blocker; correct alongside Phase4 visual remediation.**

### F06 — P2 — Now integration contract — Flat strings omit metadata/hierarchy

Location:src/content/now.ts:2;src/components/home/home.tsx:24;src/styles/home.css:45. Actual:published entries render adjacent muted paragraphs without gap or metadata role. Expected:80:151 has16px stack spacing,primary/muted narrative distinction and12/19 Plex location metadata. Evidence:populated-now-1440.png and saved Figma context. Impact:approved data alone cannot reproduce the desktop section. Fix:minimal optional typed metadata/supporting text and matching spacing/styles; no invented activities. **Blocks Phase5: no; bounded implementation improvement, separate from Phase7 factual approval.**

### F07 — P3 — Navigation technical debt — Smooth-scroll advisory remains

Location:src/app/layout.tsx:23;src/styles/globals.css:19. Actual:Next development warning reproduced. Expected:root advertises retained smooth scrolling to framework. Evidence:dev-suite output; awaited anchors/history pass. Fix:add documented data-scroll-behavior when retaining CSS smooth and recheck restoration. **Blocks Phase5:no.**

## P. Targeted remediation plan

- **Mandatory before Phase5:**F01 visible keyboard focus plus regression;F02 experience row proportions;F03 measured heading/mobile rhythm;F04 About location. Rerun targeted keyboard and390/1440 comparisons, then existing gates. No new dependency needed.
- **Minor improvements:**F05 metadata/header/backdrop corrections,F06 optional Now roles/spacing,F07 smooth-scroll attribute. Keep content truthful and avoid fixed heights or duplicate responsive DOM.
- **Deferred Phase6:**approved Living Workspace media, poster integration, controls and media failure/reduced-motion verification. Neutral fallback accepted now.
- **Deferred Phase7:**four verified featured articles, approved experience and About narratives, current Now updates and permission for public assets. No real publication status changed for review.
- **Deferred Phase8:**native zoom/cross-browser/AT/forced-colors/hardware safe-area checks, performance measurement and final populated-content comparisons. Current focus defect cannot be deferred as comprehensive QA.
- **Release requirements:**verified production origin/canonical/social assets,all public links and asset rights,known development dependency risk disposition,content sign-off and explicit deployment authorization.

## Q. AC-03.x acceptance

| Criterion | Evaluation |
|---|---|
| AC-03.1 section order/hierarchy/no cards/photos | CONDITIONAL:order and architecture pass;F02–F04 visual corrections pending. |
| AC-03.2 text-first direct links and archive | PASS implementation via four isolated published entries;final four approved articles remain Phase7/release pending. |
| AC-03.3 correct overlay/all controls/focus/scroll/mobile | FAIL visible-focus requirement,F01;other exercised interactions pass. |
| AC-03.4 only header/three narratives/optional link,training truthful | PASS in populated actual production components;public draft fallback is intentionally shorter. |
| AC-03.5 screenshots/Figma/differences/gates | Review evidence delivered,technical gates pass with known warnings;visual/accessibility acceptance pending F01–F04. |

## R. Phase5 readiness

**CHANGES REQUIRED.** Apply the bounded mandatory corrections and re-review affected surfaces before accepting the Phase4 gate. Do not publish real projects or invent narratives to clear it. Phase5 is not blocked by missing final animation/articles/personal narratives or comprehensive Phase8 QA. No Phase5 implementation started; all review servers stopped and temporary workspace retained without cleanup.

