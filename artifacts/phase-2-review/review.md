# Phase 2 independent review — 3 December 2026

## A. Executive summary

Verdict: CHANGES REQUIRED. Existing gates pass, but they never exercise the published article loader. A synthetic published fixture can and should verify this mechanism without owner-approved project content. Correct the quote primitive before adopting it as the Phase 3 article foundation. No confirmed draft article HTML/client-bundle leak was found in current production output. Public legacy images have a separate permission/redaction risk.

## B. Scope compliance

Reviewed actual source, config, tests, docs and dirty worktree. No final Projects/archive/detail/homepage/modal was added. No database, CMS or 3D packages; no invented final article was found. The registry keeps four approved targets as drafts. Earlier migration and locale edits remain in the uncommitted worktree, so HEAD diff cannot independently isolate Phase 2 attribution. This review changes only artifacts/phase-2-review. No dependency, source, project document, Figma or publication change; no commit/push/deploy.

## C. Phase 1B closure

Rerun shell assertions pass at320/390/768/1024/1440/1920. Gutter/reference assertions verify24/342 at390 and96/1248 at1440. Article browser measurements independently confirm342px at390; native scrollbar thumb background is none at all inspected widths. Legacy four-test production smoke suite passes. No need to reopen the broader Phase 1B audit.

## D. Content architecture

Registry, selectors and explicit validation are small and appropriate for a local static portfolio. No service/repository abstraction is needed. Metadata has one V3 project registry; MDX bodies do not repeat project metadata. Legacy content is intentionally still separate for compatibility. Profile module is shared with shell contact URLs, though name/title/location remain hardcoded in portions of shell markup and locale content; consolidate V3 consumers when editing those fields, without deleting legacy data.

Experience contains Telkom internship and DBS training with optional problem/approach/outcome and known related slugs, all draft. There is no public experience selector/related-link consumer yet. Now is an empty draft structure; About narrative is not invented. Experience status is draft-only, so public publication rules for experiences remain future integration.

## E. Registry and selectors

Featured order is Chatbot KKN UNDIP, WalletX, FTTH Monitoring Dashboard, InvestSense AI. Published selection, featured ordering, years, lookup, unknown slug, published slugs and related published projects work on synthetic metadata. Sorting filters before sort, so array order is not mutated. Returned objects still reference registry records; no current consumer mutates them. Four real records remain draft and public selectors return none.

## F. Published loader — technical readiness

src/content/article-loader.ts imports server-only, resolves only a published project, rejects unknown/draft/missing-reference values with undefined, and imports a local MDX module using the validated slug. Matching article paths are enforced by validation. Missing module import rejects the promise; no friendly contextual error wraps it. Normal production build should catch missing references through prebuild validation.

Crucially, rg confirms there is no consumer or test import of loadPublishedArticle. The article preview directly imports article-fixture.mdx. Thus current green build proves direct MDX integration, not the loader's dynamic module context or default export contract. Four unit tests do not exercise it. It is not valid to defer this only because genuine articles are unapproved. See F01; recommend an isolated synthetic published registry/MDX fixture using the same actual loader core and the Next compilation path. This review did not edit the loader or promote real records, so the synthetic loading path remains NOT RUN, not FAIL and not PASS.

## G. Publication boundaries

Current production preview responses: /article-preview404, /article-preview?preview=true404, /shell-preview404. Checks are server-side NODE_ENV guards, not noindex access control. No routes/sitemap for projects exist yet. No fixture/draft string match was found in a targeted scan of .next/static/chunks for the known fixture and registry strings. This is a limited string scan, not proof that all future serialization is safe.

Registry and generic selectors themselves lack server-only enforcement. Currently no Client Component imports them, so no actual client leak is established. The article loader is server-only. Phase 3 should keep private registry/article access on the server and pass published DTOs only; a server-only public-access facade is sufficient if client components later need isolated data. Do not add security layers for already-public profile text.

Static assets are independent of metadata status: WalletX and FTTH screenshots are HTTP200 in production despite draft records. See F03. Future generateStaticParams/sitemap protection is NOT IMPLEMENTED and not credited as tested.

## H. Validation

npm build invokes validate:content, then next build. Validation checks slug format/uniqueness, nonempty title, status, integer year1900..current year, positive integer unique featured order, HTTP(S) URLs, published summary/year/article requirements, exact slug-based article path, existence of declared assets and related integrity. Incomplete drafts pass. HTTP URLs are not disallowed by the current contract, and no remote MDX execution exists.

Limits: existsSync confirms existence, not regular-file type; asset references inside MDX bodies are not enumerated automatically; there is no approval/permission field. These are trusted authoring conventions, not a hostile-input parser. Do not claim build validation proves image privacy or owner approval. Now/profile are not covered by the validator; runtime incomplete draft narratives are permitted. Tests need targeted negative cases listed below, not a generic schema library.

## I. MDX integration

Actual tree: @next/mdx16.4.6, @mdx-js/loader3.1.1, @mdx-js/react3.1.1, @types/mdx2.0.14. next16.4.6 and React19.3.1 unchanged. One compiler integration, no remote evaluator, no unnecessary runtime compilation. tsx4.23.15 plus Node's test runner is one simple test setup, not a second unit framework. Mapping includes Note,Figure,Table and table; explicit JSX Table is used because raw JSX table bypasses Markdown mapping. Import local modules from trusted files only. Lockfile provides reproducibility; @next/mdx manifest uses a caret range, so a future dependency update should retain compatibility with pinned Next.

## J. Article visual comparison

Inspected active component properties and screenshots: prose44:90/93, note44:97, code44:104, quote44:111/114, table44:118, architecture45:90; also rendered WalletX45:94 and45:218 for composition. Reference images figma-0..4 correspond to prose desktop, prose mobile, note, code, quote desktop. Some requested captures were not returned as images; property evidence remains available.

Confirmed match: desktop prose19/30, mobile17/27; H2 desktop26/35 weight600 and mobile23/31; reading width720px at1440 and342px at390; note padding24, body17/27 and label15/22; code13/23 Plex on warm panel; table headers15/22, body14/22 and restrained rules; figure caption14/22. These are component-level checks, not final Project Detail page approval.

Confirmed difference F02: quote inherits prose19/30 weight400 desktop and17/27 weight400 mobile; Figma question is26/35 weight600 and23/31 weight600, with optional14/22 supporting line. Current wrapper cannot distinguish question and attribution/support text. Code fixture also lacks the12/19 medium technical label shown in the code component; add an optional semantic label when implementing code annotations, without making it mandatory for every fenced block. Architecture diagrams currently rely on the generic Figure children API; no fake system diagram was generated. No standalone architecture-node primitive exists yet.

## K. Responsive and accessibility

Actual Chromium at320/390/768/1024/1440: no global horizontal overflow; reading widths272/342/668.16/720/720. Code and table scroll locally. Table uses a focusable labelled region; Chromium also tabs to overflowing pre. Keyboard sequence and computed styles saved in browser.json. Fonts are Manrope and Plex, with loaded faces recorded. Semantic H1/H2, list, table header, image alt, figure/caption and note aside are present. Console/page errors captured: none in review harness.

Text colors remain ink/olive/muted on canvas and warm panel; prior ratios for these verified colors are13.48/6.80/5.68 against canvas. No full WCAG certification, native zoom, assistive-technology or cross-browser review claimed. Long URLs/long inline code are not in the current fixture; behavior not separately exercised. Evidence includes full-320/390/768/1024/1440 and article-390/article-1440.

## L. Inventory

CONTENT_INVENTORY correctly distinguishes provenance from truth and marks project claims/permissions outstanding. WalletX image contains a chat with transaction/budget amounts, initials and the already-approved public contact email. FTTH dashboard contains project counts/financial aggregates and a user label. Whether these are real or sample values is not established. No credential/API key was identified in the three screenshots examined; this is not a scan of all media. InvestSense image is a landing-page capture. Existing files are still public; documentation alone cannot restrict them. See F03. No project repository was accessed.

## M. Unit coverage matrix

| Contract | Coverage | Evidence/gap |
| --- | --- | --- |
| Published selection, draft exclusion | COVERED | Exact slug lists |
| Featured order | COVERED | Opposite input order asserted |
| Year grouping | PARTIALLY COVERED | Years checked, membership/tie order not checked |
| Lookup, unknown slug | COVERED | Published, draft and absent |
| Duplicate/invalid slug | COVERED | Duplicate and traversal-style slug |
| Invalid metadata | PARTIALLY COVERED | Year and missing article tested; empty title/status/summary not independently tested |
| Duplicate featured order | COVERED | Duplicate positive order |
| Invalid URL | PARTIALLY COVERED | javascript scheme; malformed URL not tested |
| Related reference | COVERED | Missing reference and draft exclusion |
| Missing published article | COVERED | Missing field and exists callback false |
| Missing asset | PARTIALLY COVERED | Traversal path tested, safe missing-file branch not tested |
| Incomplete valid draft | COVERED | Minimal draft accepted |
| Published article loading | NOT COVERED | Neither unit nor browser invokes loader |
| Publication boundary | PARTIALLY COVERED | Selectors covered; production404 verified manually; loader and future routes absent |

exists callback stubs are appropriate for pure validation tests, but they are not MDX compilation tests. Four grouped tests are not four distinct contract checks. Test absence does not establish loader failure, but prevents technical acceptance of it.

## N. Quality gates

| Command/check | Result | Exit |
| --- | --- | --- |
| npm.cmd ls --depth=0 | PASS |0|
| npm.cmd run typecheck | PASS |0|
| npm.cmd run lint | PASS;7 existing legacy warnings |0|
| Content validation via npm.cmd run build | PASS;4 projects |0|
| npm.cmd run test:unit | PASS;4 tests |0|
| npm.cmd run build | PASS |0|
| npm.cmd run test:smoke -- --output=artifacts/phase-2-review/legacy | PASS;4 tests,8.7s |0|
| Shell config Playwright, output=artifacts/phase-2-review/suites | PASS;8 tests,18.9s |0|
| Production preview/assets HTTP checks | PASS as measurements;http.json |0|
| npm.cmd audit --omit=dev | PASS;0 vulnerabilities |0|
| npm.cmd audit | FAIL;3 moderate development entries,glob/minimatch/sucrase |1|
| git diff --check | PASS;line-ending notices |0|

Browser test gaps: MDX suite checks rendering and local overflow but no console/pageerror listener, no per-article computed fonts, no production fixture guard, no loader. Independent harness checked current fonts/errors/widths; production guard checked via HTTP. Shell suite still verifies all six viewport compositions and closure assertions. Legacy suite still verifies locale persistence/race, modal, navigation and font loads.

## O. Findings by severity

### F01 — P1 — Published loader acceptance has no executable evidence

- Category: functional readiness/test coverage gap; not a proven runtime defect.
- Files: src/content/article-loader.ts:6–10; tests/unit/content.test.ts:1; src/app/article-preview/page.tsx:3.
- Actual: all real records draft; preview statically imports a different fixture; no consumer/test imports loader. Build can pass while loader path is never compiled as a route dependency.
- Expected: same loader logic exercised against a synthetic published record+local MDX under Next, also asserting draft/unknown/missing rejection and module default render.
- Evidence: source consumer search, four unit tests, green build and direct-import fixture. Synthetic Next loader test NOT RUN during this read-only review.
- Impact: cannot approve dynamic module resolution and public loading contract for Phase3.
- Fix: execution agent should isolate loader's registry/import dependency minimally for a test fixture or use a test-only Next harness. Keep fixture out of real registry/routes/sitemap and never publish an actual project just to test.
- Blocks Phase3: yes, before consuming the loader in final routes. Owner article approval is unrelated to this technical test.

### F02 — P2 — Quote primitive loses the approved question hierarchy

- Category: confirmed component visual deviation.
- File: src/styles/article.css:12; src/mdx-components.tsx:5.
- Figma: question26/35 semibold desktop,23/31 semibold mobile, supporting line14/22.
- Actual: blockquote inherits19/30 regular or17/27 regular; no semantic question/support mapping.
- Evidence: browser.json quote computed styles, article-390.png, figma-4.png and44:114 property read.
- Impact: approved editorial question treatment becomes ordinary prose in an olive border.
- Fix: provide the small reusable quote/question treatment with optional supporting text, or style standard quote content plus an explicit caption appropriately. Match Figma without changing generic prose.
- Blocks Phase3: before article visual integration acceptance; does not block other isolated UI work.

### F03 — P2 — Unverified legacy screenshots are publicly retrievable

- Category: existing asset/privacy verification risk; not a newly introduced leak or proven confidentiality breach.
- Files: public/images/walletx.png;public/images/web-dashboard-ftth.png;CONTENT_INVENTORY.md:10.
- Actual: production returns200 for both images while project records are drafts and inventory says permission/redaction is unverified. Images visibly contain transaction/budget values or company project/financial aggregates.
- Expected: private/unapproved evidence stays outside public, or only confirmed permitted/redacted copies are served.
- Evidence: local image inspection and http.json. No conclusion that values are real, secret or unauthorized is asserted.
- Impact: filtering draft records cannot restrict direct asset URLs; proceeding to public release without review may expose data.
- Fix: owner/execution agent should establish whether data is sample/permitted; if not approved, move originals out of served paths and update legacy consumers or use authorized redacted copies. Do not delete user files during review.
- Blocks Phase3: no for isolated UI; blocks publication/reuse of those assets until decision.

## P. Targeted plan

Mandatory before Phase3 loader integration: F01 synthetic Next/MDX loading test with positive and negative cases. Correct F02 before accepting article styling. Recommended: narrow missing negative validation assertions; optional code metadata primitive; centralize remaining V3 profile string consumers when edited. Add server-only registry facade if a public client boundary is introduced, rather than exporting raw drafts.

Deferred: real articles, owner narratives, project routes, static params, related experience resolver, sitemap and archive integration. Release requirements: F03 permission/redaction, verified claims, production origin/social image, accessibility and performance gates, known development audit risk. Do not create fake articles or rewrite architecture to satisfy review.

## Q. Acceptance

- AC-02.1: PARTIAL. Typed source/selectors exist; no verified actual published loader consumer.
- AC-02.2: CONDITIONAL. Build validation and current selector/preview boundaries work. Future routes unimplemented; public asset permissions separate.
- AC-02.3: CONDITIONAL. Responsive primitives function, but quote differs from approved hierarchy and remaining content cases need targeted verification.
- AC-02.4: PARTIAL. Existing unit suite passes and no fabricated final content found; highest-priority loader contract remains untested.

## R. Phase 3 readiness

CHANGES REQUIRED. Perform targeted F01 test and F02 correction before adopting this foundation for public article routes. This is not a call for another framework or a full architecture rewrite. Review stops before Phase3. All changes from this review are evidence/report files only.
