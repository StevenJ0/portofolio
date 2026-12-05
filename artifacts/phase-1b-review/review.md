# Phase 1B independent review — 3 December 2026

## A. Executive summary

Verdict: APPROVED WITH CONDITIONS. No P0/P1 defect reproduced. The shell is a usable foundation for Phase 2 content architecture. Two P2 visual corrections should be completed before integrating more V3 page surfaces. This is not release approval or full WCAG certification. Source, dependencies, Figma and project documents were not changed during review. Only this artifact directory was written. Workload assumed: static personal portfolio, local content, no application backend.

## B. Design fidelity assessment

Read active Figma node geometry, text, font, line-height, tracking and paints through the connector: 26:90, 27:90, 26:250, 27:230. Native-scale reference images are saved as figma-*.png. They have transparent backgrounds because these section nodes inherit their canvas from the parent. For compare-*.png only, the references were composited onto the verified #F6F4EF canvas. Left is Figma; right is browser. Browser images contain the Next development indicator; it is tooling, not a product component.

Typography-driven composition is retained. No new cards, pill navigation, gradients or heavy effects were introduced in shell components. However, global legacy scrollbar styling still applies to V3 (F02). Native text rasterization and small glyph-width differences are visible; they do not establish a wrong font. Computed styles and FontFace status confirm the intended families.

## C. Desktop comparison

1440px: header height 97px, x=96, width=1248; wordmark 21/29, weight700, tracking -0.6px; nav width570 and 48px actions. Contact/footer total299px matches Figma. Contact grid actions x=824, top offset41.5px; headline 34/43 weight600, copy17/27, footer14/22. Dividers and footer placement match the reference geometry. Minor differences: glyph widths, curly apostrophes in copy, primary button approximately2px wider, and primary label uses canvas rather than Figma's slightly lighter #FAF8F2. None materially changes hierarchy. See compare-header-1440.png and compare-contact-footer-1440.png.

## D. Mobile comparison

390px: header height134, identity y24, nav y69; two-row composition matches. Contact/footer total529px and vertical rhythm match: heading y0, invitation y67, email y145, actions y196, socials y268, divider y340. Main difference: horizontal gutter26px and width337.98px instead of24/342 (F01). At320px the gutter is24px and long contact text wraps safely. See compare-header-390.png and compare-contact-footer-390.png.

## E. Design system and CSS architecture

Scoped semantic CSS variables are simple and appropriate. No repeated hex palette in shell components, no !important, no unnecessary dependencies or enterprise layers. Existing Tailwind colors remain legacy-only unless explicitly used. Reading width720 and shell1248 are available; archive880 and intro960 exist as tokens but do not yet have consuming layout classes. That is deferred use, not a reason to add speculative components. Global reset and scrollbar rules still cross the scope boundary; scrollbar is the confirmed visible design risk in F02. Legacy h1 styling also applies to the fixture heading; fixture typography is not evidence of a finished V3 page heading system.

## F. Shared component architecture

SiteShell, SiteHeader, ContactSection and SiteFooter remain Server Components. next/link only supplies the normal logo navigation; no broad client boundary was added. Profile links are centralized. Typed home/projects/about context handles the current navigation cases and can represent an article under projects. Main landmark, labelled navigation, contact section heading and footer are semantic. Reusability is sufficient; no extraction is needed merely to split the file. Existing legacy client wrapper is still used by root and is not double-wrapped.

## G. Font performance

Five TTF files total833448 raw bytes remain unchanged; display:swap, preload:false. Review fixture cold test: a new Chromium context, CDP cache disabled, local Next dev server over loopback, no network throttling. Three font requests loaded: Manrope164700 decoded/68860 encoded/69160 transfer bytes; Instrument Sans regular194336/112781/113081; Plex regular135580/56999/57299. Total transfer239540 bytes including reported resource overhead. Request start approximately47ms after navigation; durations15–21ms. Italic Instrument and medium Plex stayed unloaded. A subsequent cache-enabled reload reported zero transferSize for all three; font response advertised public,max-age=31536000,immutable.

Zero font preloads confirmed on fixture. Family application and loaded FontFace status agree. The fixture deliberately renders all three families, so its three-request count is not a production homepage budget. No equivalent pre-change cold network run exists in this review; 5-to-0 preload is based on prior recorded baseline versus current configuration. CLS/LCP and slow-network behavior NOT RUN. Zero preload is acceptable as a temporary compatibility strategy; reassess only the critical Manrope preload with the complete V3 hero and measured production navigation. Do not preload all families or discard required variants. No Google Fonts request is required for build.

## H. Responsive and accessibility results

Chromium actual rendering:320,390,768,1024,1440,1920px. No document overflow or out-of-viewport visible links found; no page/console error captured. At768 the split contact remains readable and header fits; no tablet Figma exists, so this is a justified interpolation. Full screenshots exist for every width.

Keyboard: skip link is first; Enter focuses main. Fresh navigation tabs through logo, Work, Experience, About, Now with a2px olive outline. Contact links and back-to-top are reachable; existing suite confirms scroll return. Reduced-motion emulation matches and computed html scroll-behavior becomes auto. Reflow at720 CSS px /450px height (equivalent content viewport of1440x900 at200%) passes. Native browser UI zoom200% NOT RUN; CSS viewport equivalence is not claimed as a native zoom interaction. Screenshot reflow-200-percent-equivalent.png records that distinction.

Rendered foreground/background pairs checked: ink/canvas13.48:1; muted/canvas5.68:1; olive/canvas6.80:1; canvas/forest11.31:1. Hover primary ink fill and secondary panel preserve legible contrast (ink/panel11.28:1). Focus olive against surrounding canvas6.80:1. This does not certify every future component, assistive technology or full WCAG compliance. No automated axe or cross-browser audit performed.

## I. Development preview and navigation

Production server at127.0.0.1:3207: /200, /files/cv.pdf200, /shell-preview404, /shell-preview?preview=true404. Server-side NODE_ENV check cannot be enabled by a normal query or DOM mutation. Route appears in build inventory but exposes not-found output; no sitemap source or production navigation references it. Fixture imports shell; shell does not import fixture. No private data found in fixture. A separate production payload byte comparison was not performed; source has no new client shell module or third-party runtime.

Logo and back-to-top work through browser tests; email mailto matches existing approved local contact data (no mail sent). GitHub https://github.com/StevenJ0 is publicly reachable. LinkedIn https://www.linkedin.com/in/steven-sihombing could not be verified through the web tool; URL matches legacy source, but account availability is NOT AVAILABLE. /projects, /about and /#now remain pending integration, not broken Phase1B implementations. Destination assertion is not destination navigation coverage.

## J. Tests and quality gates

All project gate commands below returned exit0 except the explicitly noted temporary artifact-script lint failure, corrected within artifacts by using ESM imports.

| Command | Result |
| --- | --- |
| npm.cmd run typecheck | PASS |
| npm.cmd run lint | PASS;0 errors,7 existing legacy warnings |
| npm.cmd run build | PASS; preview is listed, guarded404 verified separately |
| npm.cmd run test:smoke -- --output=artifacts/phase-1b-review/legacy-suite | PASS;4 tests,8.5s |
| npm.cmd exec playwright test -- --config=playwright.shell.config.ts --workers=1 --reporter=line --output=artifacts/phase-1b-review/shell-suite | PASS;6 tests,15.3s |
| git diff --check | PASS; Git line-ending notices only |
| Browser evidence harness | PASS after correcting audit-only URL; browser-results.json and additional-browser.json |
| npm audit | NOT RUN again; no Phase1B dependency delta identified against accepted in-session baseline; existing three moderate development findings retained |

The repository has a dirty, uncommitted Phase1A baseline; full diff from HEAD also contains earlier migration and user changes and cannot independently isolate Phase1B dependency history. Manifest/lock changes were not made in this review.

Test limitations: six shell cases repeat one journey and check href, not future target availability. Computed font-family substring assertions alone could pass with failed font downloads; this review independently confirmed loaded faces/network, and legacy suite explicitly loads required faces. Shell suite does not assert mobile Resume visibility, inner-page aria-current, hover/reduced-motion, HTTP failures or geometry against Figma. Document width assertion can miss clipped descendants due to legacy body overflow-x:hidden; review also checked link bounds. Keep these as targeted coverage improvements, not grounds for generating future features. Screenshots are artifacts, not automatic visual parity assertions.

## K. Findings

### F01 — P2 — Mobile reference gutter is too wide

- File: src/styles/editorial.css:10,22.
- Figma:390px frames use24px side padding and342px content width.
- Actual: clamp(24px,6.667vw,96px) evaluates to26.0013px; measured x26/width337.98px on header, contact and footer.
- Evidence: browser-results.json width390; compare-header-390.png; compare-contact-footer-390.png.
- Impact: all shell edges move2px inward; available text width loses4px. This is a reference-width deviation, not an intermediate adaptation.
- Fix: preserve24px at the390px reference, then interpolate toward96px at1440; rerun320/390/intermediate screenshots. Do not change desktop96px.
- Blocks Phase2: no for content architecture; fix before V3 visual integration is accepted.

### F02 — P2 — Legacy gold scrollbar styles apply to V3

- File: src/styles/globals.css:33–39; imported by src/app/layout.tsx:3.
- Expected: warm editorial shell uses approved restrained palette; legacy styling should remain isolated.
- Actual: V3 computed ::-webkit-scrollbar-thumb background is linear-gradient(rgb(232,160,32),rgb(196,133,26)); track rgb(10,10,10).
- Evidence: additional-browser.json, measured directly on /shell-preview. Headless screenshots use overlay/hidden scrollbars and do not show the artifact; visual effect depends on platform scrollbar rendering.
- Impact: platforms rendering the styled scrollbar show the old gold/dark identity on V3 pages.
- Fix: scope existing scrollbar rules to the legacy surface or conditionally restore a neutral/native scrollbar on pages containing V3, preserving legacy compatibility. No new decorative scrollbar is needed.
- Blocks Phase2: no for content architecture; fix before shared shell production visual acceptance.

No P0/P1 finding was established. Do not promote platform text rasterization or the dev indicator to product defects.

## L. Targeted remediation

- Mandatory before Phase2 content architecture: no blocking defect established. Preserve the existing compatibility suite and server-only shell boundary.
- Recommended next correction: F01 and F02; then assert mobile reference container width and inspect a platform with visible scrollbars. Add only focused tests for already-implemented nav context/mobile visibility and failure handling when touching those behaviors.
- Deferred integration: /projects,/about,/#now, article reading wrappers and final heading styles. Do not manufacture routes during remediation.
- Release requirements: native zoom/cross-browser and assistive-technology checks; production font/CLS/LCP evidence; verified LinkedIn availability, production origin and permitted social preview image; existing development dependency risk decision; final visual owner acceptance.

## M. Acceptance criteria

| Criterion | Assessment |
| --- | --- |
| AC-01.1 | Conditional: visual identity and desktop rhythm match;F01/F02 remain |
| AC-01.2 | PASS within implemented shell; six widths and keyboard behaviors verified, future targets deferred |
| AC-01.3 | Conditional: semantic tokens and three fonts verified; mobile gutter and final font performance strategy need follow-up |
| AC-01.4 | PASS for rerun engineering gates; seven legacy warnings remain, audit not repeated, no source changes made |

## N. Final verdict

APPROVED WITH CONDITIONS. Phase2 content architecture can begin without redesigning the shell. Resolve F01/F02 before accepting additional visual page integration. No source, project documentation, font file, dependency or Figma edits; no commit,push or deploy.

## Evidence index

- References: figma-header-1440.png,figma-header-390.png,figma-contact-footer-1440.png,figma-contact-footer-390.png.
- Comparisons: compare-header-1440.png,compare-header-390.png,compare-contact-footer-1440.png,compare-contact-footer-390.png. Left=Figma;right=browser; no rescaling.
- Browser: header-1440.png,contact-1440.png,footer-1440.png,full-1440.png and matching390px files. Full320/768/1024/1920 available. Fixture main intentionally contains900px test space; it is not homepage composition.
- Accessibility: focus-390.png,reflow-200-percent-equivalent.png.
- Measurements: browser-results.json,additional-browser.json,production-http.json.
- Reproduction harness: browser-review.mjs. Requires local dev server3206; writes only this artifact folder.
