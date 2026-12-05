# Phase 2 content and asset inventory

All project and experience records are drafts. Being present in legacy source or Figma establishes provenance, not truth, permission or publication approval.

| Source | Information present | Verification still needed |
| --- | --- | --- |
| Approved Figma and PRD | Featured order: Chatbot KKN UNDIP, WalletX, FTTH Monitoring Dashboard, InvestSense AI | Project descriptions, ownership, dates, outcomes and articles |
| `src/locales/en.ts`, `id.ts` and legacy project components | Project descriptions, legacy links, roles, dates and performance claims | Source repositories, personal contribution, metrics, deployment status, owner approval; do not publish claims as facts yet |
| Telkom and DBS entries | Internship and training labels and draft periods | Owner/CV verification, problem, approach, outcome and permission; no employment claim for DBS |
| Shared shell and legacy contact | Name, role, location, email, GitHub, LinkedIn and CV path | Owner approval of current public details, LinkedIn reachability, CV permission and current content |
| Former `/images/walletx.png` | WalletX chat screenshot; prior legacy project card and modal | Transaction/budget information and an identifier are visible; sample status and permission unknown. Original retained at ignored `private-evidence/phase-2/walletx.png`. Old public URL returns 404 locally. Owner must approve and authorize redaction before reuse. |
| Former `/images/web-dashboard-ftth.png` | FTTH dashboard screenshot; prior legacy project card and modal | Project and financial aggregates and a user label are visible; confidentiality and permission unknown. Original retained at ignored `private-evidence/phase-2/web-dashboard-ftth.png`. Old public URL returns 404 locally. Company permission and redaction review required. |
| `public/images/investsense.png`, `magang-ftth/`, `telkom1.jpeg`, `telkom2.jpeg` | Other existing candidate images | Permission, provenance and redaction review remain outstanding. These files have not been certified safe by the targeted F03 remediation. |
| `public/images/placeholder.jpg` | Placeholder | Do not publish as a project screenshot |
| `public/files/cv.pdf` | Existing CV, local HTTP 200 | Owner approval, accuracy and public distribution permission |

Other legacy project entries and images require the same provenance and content review. No owner portrait belongs in About. No screenshots, project metrics, claims, URLs or narratives were migrated as published content. No project source repositories were accessed.

The active archive Figma additionally includes Diponegoro Chemistry Fair 2026 and 2025, Rekan Wicara, and WarnaAjar. These are planned archive candidates, not verified publication records. Identity, dates, separate-project status, contributions, article evidence and permissions must be confirmed before adding them as published records. Phase 3 does not remove them from scope.

The two removed public paths are replaced in legacy UI by the original neutral `project-image-unavailable.svg`. The original images were already tracked in Git (commit `e05fd6d`); this local removal does not remove Git history or any existing deployment. The ignored private copies are local, are not access-controlled or backed up by Git, and must be retained securely. No historical rewrite or deployment was performed. Owner must decide whether past copies require separate remediation.

Publication requires a verified summary, year, matching local MDX article, allowed asset references, valid links and owner approval. The four featured orders are release targets; they do not make draft records public. Production selectors and `loadPublishedArticle` exclude drafts. Draft access is intentionally not implemented; develop drafts through local files and isolated fixtures. Preview routes return 404 in production.

Adding a published article: create `src/content/articles/<slug>.mdx`, add verified metadata to the single registry, set `status: 'published'`, then run `npm run validate:content`, unit tests and build. MDX is trusted repository code; never accept remote or user-supplied MDX. Before integrating Phase 3, verify the loader with a real approved article and connect its selectors to static route generation, related links and sitemap; none of those routes exist yet.

Phase 4 homepage: the Living Workspace currently uses a neutral text fallback because a suitable approved, licensed poster is not available. The selected-projects and Now sections show empty states until approved records are published. Experience entries show existing metadata, but their problem, approach and outcome narratives remain drafts; the dialog does not expose draft narrative text. The About statement and limited paragraph avoid adding unverified personal claims. Obtain owner-approved copy, project evidence and permission for the intended hero asset before final visual or content acceptance. Phase 3 routes and sitemap integration now exist as recorded in `IMPLEMENTATION_PLAN.md`; the earlier Phase 2 instruction above is historical.
