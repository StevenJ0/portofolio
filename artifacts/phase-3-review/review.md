# Independent Phase 3 review — 3 December 2026

## A. Executive summary

Verdict: CHANGES REQUIRED for targeted design/reuse corrections. No current P0/P1 publication defect was reproduced. Actual published routes work in the existing isolated production build; draft/unknown/invalid URLs return404. Normal production with zero published records builds and passes smoke tests. The remaining issues are verified P2 layout and component-reuse problems, plus a repeatability/safety gap in isolated-build setup. Do not redesign the architecture.

## B. Scope compliance

Actual route, loader, selectors, CSS, metadata, sitemap, tests and artifacts inspected. The repository remains dirty from earlier phases; HEAD diff combines migration/user edits, so not every existing diff is attributable to Phase3. No final article, homepageV3, About or Experience modal introduced. No new Phase3 dependencies found. Original four project records remain draft. Review changed only artifacts/phase-3-review, started local servers and reran existing tests; no source, dependency, project document, Figma or registry edits, and no commit/push/deploy.

## C. Archive visual assessment

Figma active43:90/43:177 screenshots and nested43:102/105/189/192 properties read. Verified match: archive880px at1440 with x280;342px at390 with x24. Intro padding64/40 top, heading44/52 or36/44 weight500, Instrument Sans; introduction17/27, titles24/32 or22/29, descriptions16/26. Text-first list, no thumbnails/cards/badges.

Differences independent of synthetic wording: year block55px versus75px Figma; description columns880px versus680px Figma at desktop, intro text880px versus560px. These alter row wrapping and cumulative rhythm (F01). Two synthetic projects cannot establish the exact total page height of an eight-project archive; height differences caused solely by content count are not findings.

## D. Detail visual assessment

Figma45:94/45:218 and identity/end sections inspected. Title64/72 and42/49, subtitle34/43 and23/31, Manrope600, prose19/30 or17/27, widths960/720/342 all match observed styles. Neutral hero is clearly labelled synthetic; its aspect ratio/content differs from WalletX screenshot deliberately, not a fake product screenshot.

Confirmed rhythm mismatch: Figma has40px between the header frame end and hero start; current hero starts immediately at header end. Article end omits the reference hairline and uses23/31 on desktop where Figma45:192 is26/35; metadata technologies reuse12/19 medium even though45:113 is13/22 regular. See F03. Optional missing role/technology/links are correctly omitted and are not empty-section defects. Architecture-node styling is not exercised by current fixture; no exact architecture-figure parity claim is justified. Synthetic title length and prose differ from WalletX, so final page parity remains unproven.

## E. Architecture integration

Routes use original typed registry, publication selectors, server-only article loader and MDX components. No duplicate loader. generateStaticParams returns published slugs; dynamicParams=false and server notFound provide complementary boundaries. Adding a validated published file requires no manual page-code edit. Metadata uses the published lookup, not raw slug data. Related projects are filtered by publication selector.

ProjectEntry is small but its font relies on ancestor.projects-archive. Browser clone into the existing shell proves fallback to Manrope, contrary to the approved homepage list font (F02). Fix the shared component's own family rather than duplicating a homepage entry component. Existing profile string duplication and future About/Now links remain previously documented integration concerns.

## F. Publication boundaries

Independent production browser checks on the existing isolated build: published synthetic archive/detail200 with actual MDX text; walletx draft404, unknown404, invalid encoded-space slug404, preview query404, projects-preview route and detail404, loader/article previews404, two restricted image paths404. Normal production smoke independently confirms empty archive, title metadata, fixture/draft exclusion, previews and image paths. Empty generateStaticParams builds successfully.

No real record promoted. Known synthetic strings did not match normal production static client chunks in targeted scan; this is a limited string check, not proof of all possible future serialization. Registry is not currently imported by a Client Component. Server-only loader enforces local imports. Normal sitemap has no synthetic/draft records; isolated sitemap includes only loopback root/archive/two published synthetic slugs. No synthetic route was deployed.

## G. Isolated build safety

Historical cause is concrete in session evidence: temporary node_modules was a Windows junction to the main installation. Remove-Item failed, and subsequent npm ci operated through the junction before creating a real temporary installation, emptying main node_modules. A lexical temp path did not isolate the linked target. Do not repeat this sequence; no destructive reproduction was attempted.

Current state checked: main and temporary node_modules are Directory, not ReparsePoint; temporary root is also not ReparsePoint. SHA256 matches for six actual implementation files: page components, projects CSS, article CSS, detail route, loader and sitemap. Only synthetic registry differs as intended. Existing independent dependencies and .next outputs are in the temporary root. Review safely started the existing temporary production server, ran read-only browser checks and stopped it. No npm ci, dependency install, junction creation or cleanup operation was performed in review.

The persisted verify-isolated.mjs is only a browser verifier against port3215; it does not install or remove files. There is no checked-in reproducible setup script with containment/reparse guards. Thus no presently executable destructive repository script was found, but setup remains ad hoc and must not be copied from the incident transcript (F04). Recommend a dedicated guarded setup with separate physical dependencies before another isolated build is created. Main source/private-evidence must never be copied wholesale or linked into it. Source/lockfile hashing before/after and no recursive cleanup of reparse paths are appropriate guards. No current workspace-deletion blocker is asserted merely from the resolved historical incident.

## H. Metadata and sitemap

Archive title/description, detail title and published project description present. Open Graph/Twitter text defined; no fabricated absolute domain or OG image. Sitemap validates HTTP(S), origin-only path, no credentials/query/hash. Missing SITE_ORIGIN returns an empty sitemap: an honest temporary release gate, not a broken published-origin claim. Canonical, verified production origin, social image and preview noindex deployment policy remain release requirements. Loopback origin was applied only in temporary server/build environment, not main env files.

## I. Responsive/accessibility/performance

Production browser reviewed320/390/768/1024/1440/1920 on both page types. No global overflow in tested content. Prose width272/342/668.16/720/720/720; local code/table overflow works in390 test. Stable hero dimensions, meaningful alt/caption, semantic header/nav/main/footer and headings present. Skip first focus has2px olive outline and Enter targets main. Reduced-motion emulation yields auto scrolling. Text ink/muted/olive use approved canvas contrasts previously measured13.48/5.68/6.80. No new low-contrast combination observed. Full WCAG, native zoom, AT and cross-browser NOT RUN; equivalent reflow is supported by narrow viewport checks only.

Cold separate browser contexts, unthrottled local production server: archive downloaded Manrope164700 decoded/69160 transferred and Instrument Sans194336/113081. Detail downloaded Manrope164700/69160, Plex medium136704/58516 and Plex regular135580/57299. No Instrument on a fresh detail navigation and no unused italic on archive. No LCP/CLS improvement claimed. Client code remains normal Next Link/image/runtime; no new broad client boundary or heavy package.

## J. Navigation/smooth scrolling

Exact dev advisory: Detected scroll-behavior:smooth on html; add data-scroll-behavior=smooth. Cause: globals.css html smooth plus root layout without that attribute. [Official Next explanation](https://nextjs.org/docs/messages/missing-data-scroll-behavior) describes opting navigation scroll handling into awareness of smooth scrolling. Archive-to-detail, explicit back link, browser back/forward (awaited URL completion), and arrival scroll0 worked in production. Initial browser-results history samples were collected too early; independent awaited follow-up confirmed back=/projects and forward=/projects/phase3-fixture. Do not treat the earlier sampling result as a bug. Reduced-motion auto worked. Recommendation: add the documented html attribute when retaining smooth scrolling, then verify scroll restoration at nonzero archive positions and anchors. This is an advisory/P3 issue, not a reproduced functional blocker. Exhaustive nonzero-position restoration and all home anchors NOT RUN.

## K. Quality gates and test quality

| Command | Result | Exit |
| --- | --- | --- |
| npm.cmd run typecheck | PASS |0|
| npm.cmd run lint | PASS;7 legacy warnings |0|
| npm.cmd run test:unit | PASS;4 tests |0|
| npm.cmd run build | PASS;prebuild content validation4 projects |0|
| npm.cmd run test:smoke -- --output=artifacts/phase-3-review/normal-production | PASS;6 tests,9.2s |0|
| Playwright shell config --workers=1 --reporter=line --output=artifacts/phase-3-review/dev-suite | PASS;15 tests,22.5s |0|
| node artifacts/phase-3-review/browser.mjs | PASS on verified existing isolated production build |0|
| git diff --check | PASS;line-ending notices only |0|

No dependency/security remediation repeated; no packages changed in review. Existing three moderate development findings remain per Phase3 evidence. Independent npm ci NOT RUN for safety.

Strengths: status and rendered MDX checked, grouping asserted, related-link presence, empty production archive, real loader, private URL and preview protection. Weaknesses: synthetic tests have one entry per year so same-year ordering is not verified there; unit selector tests cover basic ordering. Normal smoke only checks two forbidden sitemap strings, not the exact allowed set. Existing verifier reads title counts but does not assert every synthetic entry/order. Current independent browser confirmed actual styles and statuses; tests have no Figma geometry assertions or standalone ProjectEntry font assertion. Hero optional metadata variants not comprehensively exercised. Screenshot files alone do not assert visual parity. Temporary setup is not reproducible safely from one command (F04).

## L. Findings

### F01 — P2 — Archive spacing and text-column widths differ from active frames

- Files:src/styles/projects.css:4,6,12.
- Expected:Figma43:106/193 year block75px:top24,label22,gap12,hairline1,bottom16. Intro paragraph width560; descriptions680 desktop.
- Actual:year h2 height55 with16px top/bottom and border at bottom; intro/description widths880. Browser results confirm at1440 and390. First project begins20px earlier per year group; long summaries wrap differently on desktop.
- Impact:editorial rhythm and text measure drift regardless of synthetic content. Short fixture copy hides the wrapping issue.
- Fix:recreate measured year label/rule spacing and cap intro/summary widths fluidly. Preserve880/342 outer containers and project entry padding.
- Blocks Phase4:correct before accepting/reusing the populated archive/list visual foundation; no need to add real published articles.

### F02 — P2 — Shared ProjectEntry loses Instrument Sans outside archive wrapper

- Files:src/components/projects/project-pages.tsx:10;src/styles/projects.css:1,7.
- Expected:ProjectEntry retains approved list typography when reused on homepage.
- Actual:only.projects-archive declares Instrument Sans. Moving an unchanged rendered entry directly under existing editorial main switches computed font from instrument to manrope. browser-results.json.entryReuse records this browser-only probe; source was not mutated.
- Impact:Phase4 reuse silently renders the wrong family or encourages duplicated styling/markup.
- Fix:set family on the reusable entry (or a shared list primitive used by both contexts) and add one browser assertion outside archive wrapper.
- Blocks Phase4:yes before consuming this shared entry in homepage implementation.

### F03 — P2 — Article figure transition and end navigation lack approved rhythm

- Files:src/styles/projects.css:16,25–29;src/components/projects/project-pages.tsx:27–30.
- Expected:Figma header-to-hero40px frame gap; end navigation hairline, desktop heading26/35 and48px text actions with24px gaps. Technologies when supplied are13/22 regular Plex.
- Actual:header end equals hero start (e.g. desktop y479) with zero external gap; end has no rule, desktop heading23/31, regular body links; technology shares12/19 medium metadata class. Hero placeholder height differences are not counted as defects.
- Impact:reading transitions and navigation hierarchy differ from approved article pattern.
- Fix:apply the missing outer spacing and exact end-nav treatment, separate technology style from metadata. Do not require absent data or force a fixed article height/template.
- Blocks Phase4:not a publication/security blocker; correct before article visual acceptance.

### F04 — P2 — Isolated-build setup is ad hoc after a destructive junction incident

- Files:artifacts/phase-3/isolated-path.txt:1;artifacts/phase-3/verify-isolated.mjs:1;session setup commands (not a checked-in setup script).
- Actual:verifier assumes an already running temporary server; no reproducible setup guards ownership, reparse ancestry, separate dependency installation or cleanup. Prior manual junction/npm ci sequence damaged shared dependencies. Current physical copy is safe to read and was verified, not rebuilt.
- Expected:repeatable setup never shares node_modules, copies only allowed source/config/public files, checks containment and reparse points before install/cleanup, and separates output/env from normal build.
- Impact:future engineer replaying the earlier manual approach can repeat workspace dependency loss; tests cannot be reproduced safely from verifier alone.
- Fix:add a small guarded setup/run workflow with independent installation and no node_modules junction. Avoid recursive cleanup unless resolved paths and reparse conditions are checked. No new packages are needed.
- Blocks Phase4:not current app execution; mandatory before rerunning isolated setup or accepting its repeatability claim. No persistent destructive script was found, so this is not classified as an active P1 deletion vulnerability.

No P0/P1 confirmed. Smooth-scroll attribute is P3 follow-up as described in J.

## M. Targeted remediation

Mandatory before Phase4 reuse acceptance:F01/F02. Recommended current-phase corrections:F03 and safe reproducible isolated workflow F04; implement F04 before any new isolated installation. Add only relevant geometry/font/ordering assertions and retain existing suites. Deferred:homepageV3, about/now/experience, genuine articles and final visual-content parity. Release requirements:four approved featured articles, remaining asset rights/redaction, verified origin/canonical/social image, performance/cross-browser/accessibility gates, known dependency risk. No redesign or fabricated article is needed.

## N. AC-04 acceptance

- AC-04.1:CONDITIONAL. Published selection/grouping and empty state work;F01/F02 visual/reuse gaps remain.
- AC-04.2:PASS for exercised real route/loader/template, metadata, direct/back links and404 boundaries in production, with isolated setup repeatability caveat.
- AC-04.3:CONDITIONAL. Widths/technical content/reflow pass tested cases;F03 hierarchy/spacing differs;full accessibility deferred.
- AC-04.4:RELEASE PENDING. Four real selected projects remain draft as required; synthetic articles are not owner-approved work and do not satisfy release content.

## O. Final verdict and evidence

CHANGES REQUIRED:small visual and reusable-component fixes before Phase4 integration. No architecture rewrite or migration needed. Current publication boundaries and restored dependency installation are functioning. Source and user work untouched by review.

Evidence:archive-390.png,archive-1440.png,detail-390.png,detail-1440.png are newly captured actual production rendering of synthetic content. figma-0..3.png are connector reference renders in archive desktop/mobile and WalletX desktop/mobile order. They use different content lengths/scales; no pixel-diff parity is claimed. browser-results.json contains six-width metrics, fresh font requests, HTTP status checks and keyboard/reduced-motion observations. Raw history samples require the awaited correction in J. Existing suites output is in normal-production/ and dev-suite/.
