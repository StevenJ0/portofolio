# AGENTS.md — Personal Portfolio Coding Agent

Scope: repository root and all descendants unless a more specific AGENTS.md applies. Applies to every coding agent. Read [PRD.md](PRD.md) and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) before making changes. This is an implementation project, not an open-ended design exercise.

## 1. Mission and authority

Build the approved **Warm Editorial Personal Engineering Portfolio** faithfully. The owner decides scope, content claims, visual identity, and release. Higher-level tool/system instructions and explicit latest user instructions take precedence. Within the project, PRD defines what; active Figma frames define how it looks; implementation plan defines order and quality gates. If they disagree, document the conflict; resolve harmless implementation details conservatively and ask owner before changing product intent. Do not treat exploration/archived frames as requirements.

Figma: https://www.figma.com/design/P6SJwPCrd4SO63pHiVV8mN. Use frame index in PRD. Active homes are 26:89 and 27:89. Do not use duplicated Projects Prototype frames as source of truth. Do not modify Figma without explicit request. When a connector or design context tool is available, inspect exact nodes and screenshots. If access is blocked, use user-approved exports, disclose missing evidence, do not pretend exact fidelity.

## 2. Start every task with repository discovery

- Read existing local/nested instructions, git status/branch, root manifests, lockfiles, framework config, source tree, existing tests and relevant docs. Never assume a blank Next.js repo or overwrite current portfolio.
- Identify package manager from actual lockfile and scripts. Use the existing manager; never create a second lockfile. Check runtime requirements and compatibility. Do not blindly update dependencies to latest.
- Inspect actual approved design for the surface being implemented. Capture exact font/tokens/assets/spacing and relevant responsive states. Do not hardcode values based on old proposals. Preserve verified design evidence in handoff notes if useful.
- State a concise plan with scope, expected files, dependencies, acceptance criteria, and known blockers. For nontrivial changes, keep track of completed/remaining tasks. Implement only the authorized phase or task. If asked to do all phases, proceed in dependency order and report each gate.
- Respect dirty worktree; do not discard, overwrite, format unrelated work, or revert user changes. If changes overlap a critical file, inspect diff and resolve without destructive commands. Never use `git reset --hard`, forced checkout, clean -fd, force push, or equivalent destructive actions without explicit approval.

## 3. Product and design guardrails (non-negotiable)

- Four route types: `/`, `/projects`, `/projects/[slug]`, `/about`. Experience is modal on home; Now is section; no separate pages for either. No auth, database, CMS, admin, chat, search/filter/pagination, extra blog or features without approval.
- Project lists are text-first single-column; no thumbnails, product cards, bento, or tech badge walls. Use one data source and reusable entry. Four selected projects when published; archive all published projects; click opens article directly.
- Project detail is visual-rich engineering article, with actual permitted screenshots/diagrams/code, evidence and narrative. Preserve WalletX template's reading experience; do not create a rigid mandatory thesis-style template.
- Experience entries show organization/role/period; custom editorial modal with only Problem → Solution → Outcome (or Challenge → My approach → What I learned for training), plus optional related project link. No extra sections or long article. Distinguish internship and training.
- About is Personal Editorial: asymmetrical statement and narrative, no portrait, photos of owner, avatar, or decorative human illustration. About page text-based. Now separate.
- The Living Workspace is the single signature hero visual. Use approved static asset first. Do not block core website on animation. Do not replace with stock/fake 3D art or ship heavy WebGL by default. See PRD for scene sequence and media behavior.
- Do not redesign other sections, choose different fonts, change palette, swap layout, add visual patterns, or copy reference websites unless owner explicitly asks. Match latest V3, not initial V1/V2 proposals. Do not implement frames as flattened screenshots.
- Avoid AI slop: SaaS cards, huge rounding, gradients, glass, heavy blur/shadows, decorative timelines, random icons, fake metrics, unnecessary CTAs, ornamental motion, marketing buzzwords. Typography, alignment, spacing, proportion, and legibility first.
- Use custom styling. If accessible primitives are used, style them to approved design; no unstyled default modal or native-looking admin popup. Use semantic elements and real links/buttons, not div onclick.

## 4. Engineering standards

### Stack and boundaries

Proposed Next.js App Router, TypeScript, existing CSS/Tailwind, local MDX, accessible modal primitive, unit + E2E testing. Verify compatibility with actual repo before introducing libraries. Keep architecture lean: content + components + routes + utilities; no unnecessary clean-architecture layers for a static site, no API routes for local content.

- Use server components/static generation by default if on App Router. Client components only where interaction requires it. Keep client boundary small; do not import server filesystem code or secrets into client.
- TypeScript strict; no explicit `any`, unsafe cast chains, `@ts-ignore`, or disabling rules to pass checks. Use `unknown` + validation, discriminated unions, typed props/data. Fix root cause.
- Follow SOLID and separation of concerns pragmatically. Pure content lookup/validation separate from rendering. Keep functions/components focused. Extract shared functionality when actually reused; avoid speculative abstractions, unnecessary class hierarchies or dependency injection frameworks.
- Reuse project list, article elements, layout, typography, and Experience modal components. No copy/paste desktop/mobile code paths unless a real semantic difference warrants it. CSS-driven responsiveness instead of JS screen-width detection for ordinary layout.
- Use existing naming/conventions; prefer descriptive file/component names. Do not over-engineer. Keep dependencies minimal. New package requires a clear purpose, compatibility check, license awareness, and lockfile update. Get approval for major migrations, paid services, new external infrastructure or breaking changes.
- Use semantic tokens and responsive layout from design extraction. No magic repeated hex/spacing values if tokenized; no blanket CSS `!important`. Match actual Figma font family/weight/line-height/tracking. If exact font unavailable or unlicensed, disclose and get approval for fallback before visual freeze.
- Do not use hardcoded content duplicated across routes. Build-time validation for unique slugs, featured references/order, valid years, links, known related project slugs, supported statuses and required fields. Drafts excluded from production routes/list/sitemap; no orphan links. Use trusted local MDX only. Unknown slug returns 404. No eval of untrusted content, raw HTML injection, or arbitrary remote MDX.

### Security, privacy, content and assets

- No secrets, tokens, `.env` values, internal URLs, personal contact data beyond owner-approved public information. Never commit credentials. Preserve `.gitignore`; only `.env.example` with placeholders if needed.
- Never invent projects, roles, metrics, dates, benchmarks, test results, awards, repository links, user testimonials, production adoption, or statements of personal learning. Read code and actual docs before technical claims. Mark sample content visibly in local preview and keep it out of public release. Distinguish team work vs individual contribution, built vs planned, outcome vs hoped-for impact.
- Use authentic assets only with permission, or original/licensed art. No fake product screenshot, fake portrait, or private company data. Redact identifiers and sample transaction data. Document source and license in asset manifest; preserve attribution. Never publish confidential screenshots, company code or private documents.
- Use safe external link schemes; handle new tabs deliberately (noopener/noreferrer as appropriate). Do not add tracking, external analytics or remote dependencies requiring user data without approval. No third-party scripts merely for aesthetics.

### Accessibility, SEO and performance

- Semantic landmarks, one meaningful page H1, logical headings, descriptive anchor text, alt for meaningful images, accessible figure captions, visible focus, keyboard support. Use contrast targets in PRD. Do not hide accessibility problems by removing semantics. Ensure zoom and mobile usability.
- Modal: labeled dialog, focus trap, focus restoration to correct trigger, Escape and close button, backdrop close where applicable, background inert/scroll locked, accessible internal scroll, no auto focus on destructive action. Test open/close on desktop/mobile and link navigation. Respect reduced motion.
- Optimize assets with stable dimensions, responsive sizes, lazy loading outside first view; avoid bundle bloat. Video poster/fallback, user pause/play, no audio, pause offscreen/hidden tab; reduced motion means poster by default. No 3D renderer in base page bundle unless owner approves live 3D alternative after evidence.
- Add per-route metadata, canonical derived from verified production origin, sitemap/robots, OG image only if valid. Preview noindex. Avoid duplicate SEO metadata and broken links.

## 5. Tests and definition of done for each task

Follow existing tools first; suggested Vitest and Playwright if missing. Tests before/following implementation as appropriate; use TDD for pure content validation and interaction behavior. Do not use snapshots as a substitute for assertions or visual review.

1. Run relevant tests for changed behavior; add regression tests for bugs.
2. Run project scripts for lint, typecheck, unit/integration, production build and relevant E2E. Verify exact scripts in package manifest. If scripts absent, add appropriate scripts with consistent tooling in foundation phase. Do not claim `next build` implies lint/typecheck if scripts differ.
3. Verify user flows in browser; screenshot approved frame widths (390, 1440) and inspect intermediate widths (320, 768, 1024); test no global horizontal overflow, links, articles, keyboard and mobile dialog. Compare real screenshots with actual Figma. Do not claim visual fidelity based on code alone.
4. Audit accessibility (automated where available + manual keyboard/focus/contrast), console errors, request failures, SEO and asset size. Record measured performance results and environment; targets are not evidence. Test reduced motion/fallback and media errors if touched.
5. Review diff for out-of-scope changes, secrets, fabricated content, dead links, missing asset licenses. Fix defects; do not suppress lint/tests or weaken assertions to get green. Record unavoidable blockers explicitly.

A task is done only if its acceptance criteria are satisfied and evidence is available. If tools cannot execute tests/browser/Figma, report `NOT RUN` with reason and remaining verification, not PASS. Do not fabricate test counts. Do not report future work as completed. If phase fails, stop dependent work that would hide the failure; fix within scope or report blocker and safe next step. Document any deviations and approval needed.

## 6. Git, deployment and side effects

- No commit, push, branch changes, PR, merge, production deploy, domain/DNS changes, external account action, paid API call, Figma AI credit usage, or destructive operation without explicit user authorization for that action. Do not deploy merely to test. Use local test environment and preview only with permission. Existing automatic deploy on push is not authorization.
- No schema changes (there is no database in v1). No new infrastructure, remote service or telemetry without approval. No modifying unrelated repos or assets. No use of real company/user data in tests.
- Never claim external side effect happened if not verified. If owner asks to commit, scope commit to approved work and preserve unrelated dirty files. Never include secrets or private assets.

## 7. Agent reporting format

At end of each task/phase, provide:

- Scope completed and acceptance criteria IDs; describe changes in human terms.
- Files changed, important architecture/design decisions, and assumptions.
- Tests: command, result (`PASS`/`FAIL`/`NOT RUN`), evidence paths or screenshots when available.
- Figma references used, viewport checks, known visual differences and reasons.
- Content gaps, blockers, regressions, unresolved decisions, and safe next task. Explicitly state whether any commit/push/deploy occurred.

Be concise and factual. Do not overpraise results. Ask owner only when scope/quality/claims cannot be resolved safely; otherwise make a conservative implementation choice and disclose it. User-facing site copy is English; communicate with owner in Indonesian unless requested otherwise. Preserve these rules across agents and phases.
