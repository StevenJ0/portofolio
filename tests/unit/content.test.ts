import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import type { Project } from '../../src/content/projects';
import { validateCaseStudy, validateExperiences, validateProjects } from '../../src/content/validation';
import { projectFixtures } from '../../src/content/project-fixtures';
import { experiences } from '../../src/content/experiences';
import { projects } from '../../src/content/projects';
import { experienceLog } from '../../src/content/experience-log';
import { experienceVisibility, hasPublishedExperience, selectedWork } from '../../src/content/selectors';
import { adjacentProjects, featuredProjects, projectBySlug, projectsByYear, publishedProjects, publishedSlugs, relatedProjects } from '../../src/content/selectors';

const entries: Project[] = [
  { slug: 'first', title: 'First', status: 'published', summary: 'Summary', year: 2024, featuredOrder: 2, article: 'src/content/articles/first.mdx', related: ['draft', 'second'] },
  { slug: 'draft', title: 'Draft', status: 'draft', featuredOrder: 3 },
  { slug: 'second', title: 'Second', status: 'published', summary: 'Summary', year: 2025, featuredOrder: 1, article: 'src/content/articles/second.mdx' },
];
test('published selectors exclude drafts and order deterministically', () => {
  assert.deepEqual(publishedProjects(entries).map(p => p.slug), ['second', 'first']);
  assert.deepEqual(featuredProjects(entries).map(p => p.slug), ['second', 'first']);
  assert.deepEqual(projectsByYear(entries).map(g => g.year), [2025, 2024]);
  assert.deepEqual(publishedSlugs(entries), ['second', 'first']);
  assert.equal(projectBySlug(entries, 'draft'), undefined);
  assert.equal(projectBySlug(entries, 'unknown'), undefined);
  assert.equal(projectBySlug(entries, 'first')?.title, 'First');
  assert.deepEqual(relatedProjects(entries, 'first').map(p => p.slug), ['second']);
  assert.deepEqual(entries.map(p => p.slug), ['first', 'draft', 'second']);
});
test('validation accepts incomplete drafts and valid published content', () => {
  assert.doesNotThrow(() => validateProjects(entries, () => true));
  assert.doesNotThrow(() => validateProjects([{ slug: 'draft', title: 'Draft', status: 'draft' }], () => false));
});
test('validation rejects invalid content with actionable errors', () => {
  const check = (projects: Project[], pattern: RegExp, exists = () => true) => assert.throws(() => validateProjects(projects, exists), pattern);
  check([entries[0], entries[0]], /duplicate slug/);
  check([{ ...entries[0], slug: '../oops' }], /slug/);
  check([{ ...entries[0], year: 1800 }], /year/);
  check([{ ...entries[0], repository: 'javascript:alert(1)' }], /Unsafe URL/);
  check([entries[0], { ...entries[2], featuredOrder: 2 }], /featured order/);
  check([{ ...entries[0], related: ['missing'] }], /related/);
  check([{ ...entries[0], related: [] }], /missing article/, () => false);
  check([{ ...entries[0], summary: undefined }], /missing summary or year/);
  check([{ ...entries[0], year: undefined }], /missing summary or year/);
  check([{ ...entries[0], assets: ['public/../secret'] }], /asset/);
});
test('experience relationships must refer to a known project', () => {
  assert.doesNotThrow(() => validateExperiences(experiences, projects));
  assert.throws(() => validateExperiences([{ ...experiences[0], relatedProject: 'unknown' }], projects), /related project/);
  assert.throws(() => validateExperiences([{ ...experiences[0], approach: undefined }], projects), /missing narrative/);
  assert.throws(() => validateExperiences([{ ...experiences[0], outcome: undefined, lesson: undefined }], projects), /missing narrative/);
  assert.doesNotThrow(() => validateExperiences([{ ...experiences[0], status: 'published', problem: 'Fixture', approach: 'Fixture', outcome: 'Fixture', lesson: undefined }], projects));
  assert.throws(() => validateExperiences([{ ...experiences[0], lead: ' ' }], projects), /empty/i);
});

test('archive order is year descending, then featured order, then slug; adjacency follows it', () => {
  const list: Project[] = [
    { slug: 'zeta', title: 'Zeta', status: 'published', summary: 's', year: 2026 },
    { slug: 'alpha', title: 'Alpha', status: 'published', summary: 's', year: 2026 },
    { slug: 'featured', title: 'Featured', status: 'published', summary: 's', year: 2026, featuredOrder: 1 },
    { slug: 'older', title: 'Older', status: 'published', summary: 's', year: 2025 },
    { slug: 'hidden', title: 'Hidden', status: 'draft', year: 2026 },
  ];
  assert.deepEqual(publishedProjects(list).map(p => p.slug), ['featured', 'alpha', 'zeta', 'older']);
  const around = (items: Project[], slug: string) => { const { previous, next } = adjacentProjects(items, slug); return [previous && `${previous.plate} ${previous.project.slug}`, next && `${next.plate} ${next.project.slug}`]; };
  // wraps at both ends of the archive order; plates are archive positions
  assert.deepEqual(around(list, 'featured'), ['04 older', '02 alpha']);
  assert.deepEqual(around(list, 'zeta'), ['02 alpha', '04 older']);
  assert.deepEqual(around(list, 'older'), ['03 zeta', '01 featured']);
  assert.deepEqual(adjacentProjects(list, 'hidden'), {});
  // two projects: only "next" (previous would be the same project); one project: no pager
  assert.deepEqual(around(list.slice(2, 4), 'featured'), [undefined, '02 older']);
  assert.deepEqual(adjacentProjects(list.slice(2, 3), 'featured'), {});
});

const pub = (slug: string, order: number, extra: Partial<Project> = {}): Project => ({ slug, title: slug, status: 'published', summary: 's', year: 2026, featuredOrder: order, ...extra });
test('selected work: the editor flag decides the lead, not array order', () => {
  const list = [pub('a', 1), pub('b', 2, { featured: true }), pub('c', 3)];
  const work = selectedWork(list);
  assert.equal(work.lead?.slug, 'b');
  assert.equal(work.flagged, true);
  assert.deepEqual(work.rest.map(p => p.slug), ['a', 'c']);
  assert.deepEqual(list.map(p => work.plate(p)), ['01', '02', '03']); // plate numbers keep the featured order
});
test('selected work: without a flag the first project leads, untagged; empty list is safe', () => {
  const work = selectedWork([pub('b', 2), pub('a', 1)]);
  assert.equal(work.lead?.slug, 'a');
  assert.equal(work.flagged, false);
  assert.equal(selectedWork([pub('x', 1, { status: 'draft' })]).lead, undefined);
  assert.equal(selectedWork([]).lead, undefined);
});
test('validation: one featured project, known stage, sane pipeline', () => {
  const ok = [pub('a', 1, { featured: true, stage: 'in-progress', pipeline: ['x', 'y'], article: 'src/content/articles/a.mdx' })];
  assert.doesNotThrow(() => validateProjects(ok, () => true));
  assert.throws(() => validateProjects([...ok, pub('b', 2, { featured: true, article: 'src/content/articles/b.mdx' })], () => true), /Only one project/);
  assert.throws(() => validateProjects([{ ...ok[0], stage: 'done' as 'in-progress' }], () => true), /stage/);
  assert.throws(() => validateProjects([{ ...ok[0], pipeline: ['only'] }], () => true), /pipeline/);
});
test('experience: published only counts; entries without status are drafts; production hides, development flags', () => {
  const base = { organization: 'O', role: 'R', period: 'May 2026', type: 'internship' as const };
  const draft = { ...base, status: 'draft' as const };
  const unset = { ...base };
  const published = { ...base, status: 'published' as const, problem: 'p', approach: 'a', outcome: 'o' };
  assert.equal(hasPublishedExperience([draft, unset]), false);
  assert.equal(hasPublishedExperience([draft, published]), true);
  assert.doesNotThrow(() => validateExperiences([unset], projects));
  assert.deepEqual(experienceVisibility([draft, unset], true), { show: false });
  assert.deepEqual(experienceVisibility([], true), { show: false });
  assert.deepEqual(experienceVisibility([published], true), { show: true });
  assert.deepEqual(experienceVisibility([draft], false), { show: true, flag: 'draft' });
  assert.deepEqual(experienceVisibility([], false), { show: true, flag: 'empty' });
});
test('experience log groups by year from the data and sorts most recent first', () => {
  const rows = [
    { period: 'January — February 2026', id: 'telkom' },
    { period: 'February — July 2026', id: 'dbs' },
    { period: 'October — December 2025', id: 'older' },
    { period: 'Ongoing', id: 'undated' },
  ];
  const log = experienceLog(rows);
  assert.deepEqual(log.map(g => [g.year, g.entries.map(e => e.id)]), [[2026, ['dbs', 'telkom']], [2025, ['older']], [undefined, ['undated']]]);
  assert.deepEqual(experienceLog([]), []);
});

test('published projects need no article or case study (pending page); old entries stay valid', () => {
  assert.doesNotThrow(() => validateProjects([{ ...entries[0], article: undefined, related: [] }], () => true));
  assert.doesNotThrow(() => validateProjects(projects, () => true));
  assert.doesNotThrow(() => validateProjects([{ ...entries[0], related: [], hero: { src: '/images/x.png', alt: 'Alt', width: 10, height: 10 } }], () => true)); // caption is optional
});

const study = (sections: NonNullable<Project['caseStudy']>['sections']) => ({ sections });
test('case study validation: unique ids, real text, known evidence statuses', () => {
  const ok = study([{ id: 'problem', title: 'Problem', body: 'Body', notes: [{ label: 'Note', text: 'Text' }] }, { id: 'diagram', title: 'Diagram', blocks: [{ kind: 'diagram', alt: 'A to B', nodes: [{ name: 'A' }, { name: 'B' }] }] }]);
  assert.doesNotThrow(() => validateCaseStudy(ok, 'x'));
  const bad = (sections: Parameters<typeof study>[0], pattern: RegExp) => assert.throws(() => validateCaseStudy(study(sections), 'x'), pattern);
  bad([], /no sections/);
  bad([{ id: 'a', title: 'A', body: 'B' }, { id: 'a', title: 'A2', body: 'B' }], /duplicate section id "a"/);
  bad([{ id: 'Not An Id', title: 'A', body: 'B' }], /section id/);
  bad([{ id: 'a', title: ' ', body: 'B' }], /title and a body or block/);
  bad([{ id: 'a', title: 'A' }], /title and a body or block/);
  bad([{ id: 'a', title: 'A', body: 'B', notes: [{ label: 'L', text: '' }] }], /empty note/);
  bad([{ id: 'a', title: 'A', body: 'B', blocks: [{ kind: 'evidence', rows: [{ scenario: 'S', status: 'done' as 'verified' }] }] }], /status of verified, partial, to-add/);
  bad([{ id: 'a', title: 'A', body: 'B', blocks: [{ kind: 'evidence', rows: [] }] }], /evidence/);
  bad([{ id: 'a', title: 'A', body: 'B', blocks: [{ kind: 'diagram', alt: '', nodes: [{ name: 'A' }, { name: 'B' }] }] }], /alt text/);
  bad([{ id: 'a', title: 'A', body: 'B', blocks: [{ kind: 'code', language: 'Go', code: '' }] }], /language and code/);
  // through validateProjects, and published case studies cannot keep "to add" evidence
  const project = { ...entries[0], related: [], caseStudy: study([{ id: 'a', title: 'A', body: 'B', blocks: [{ kind: 'evidence', rows: [{ scenario: 'S', status: 'to-add' }] }] }]) } satisfies Project;
  assert.throws(() => validateProjects([project], () => true), /to-add/);
  assert.doesNotThrow(() => validateProjects([{ ...project, status: 'draft' }], () => true));
  assert.throws(() => validateProjects([{ ...project, caseStudy: study([{ id: 'a', title: 'A', body: 'B' }, { id: 'a', title: 'A', body: 'B' }]) }], () => true), /duplicate section id/);
});
test('the dev fixtures are structurally valid case studies', () => {
  for (const project of projectFixtures) if (project.caseStudy) assert.doesNotThrow(() => validateCaseStudy(project.caseStudy!, project.slug));
  assert.equal(projectFixtures.find(p => p.slug === 'walletx')?.caseStudy?.sections.length, 6);
});
test('experience log prefers structured dates; period text is the fallback, with a warning', () => {
  const rows = [
    { period: 'Spring 2026', start: '2025-09', end: '2025-12', id: 'structured' }, // text says 2026, data says 2025: data wins
    { period: 'March 2026', id: 'text' },
    { period: 'whenever', start: '2026-01', id: 'start-only' },
  ];
  assert.deepEqual(experienceLog(rows).map(g => [g.year, g.entries.map(e => e.id)]), [[2026, ['text', 'start-only']], [2025, ['structured']]]);
  const base = { organization: 'O', role: 'R', period: 'May 2026', type: 'internship' as const };
  assert.deepEqual(validateExperiences(experiences, projects), []); // real data uses structured dates
  assert.match(validateExperiences([base], projects).join(), /no start\/end; ordered by parsing "May 2026"/);
  assert.match(validateExperiences([{ ...base, period: 'Ongoing' }], projects).join(), /no year found/);
  assert.throws(() => validateExperiences([{ ...base, start: '2026-13' }], projects), /Invalid experience date/);
  assert.throws(() => validateExperiences([{ ...base, start: 'May 2026' }], projects), /Invalid experience date/);
  assert.throws(() => validateExperiences([{ ...base, start: '2026-05', end: '2026-01' }], projects), /ends before it starts/);
});

test('about: page metadata stays noindex while ABOUT_INDEXABLE is false, and /about is not in the sitemap', async () => {
  const { ABOUT_INDEXABLE, pageMetadata } = await import('../../src/lib/site');
  assert.equal(ABOUT_INDEXABLE, false);
  assert.deepEqual(pageMetadata({ title: 'About', path: '/about', noindex: !ABOUT_INDEXABLE }).robots, { index: false, follow: true });
  process.env.SITE_ORIGIN = 'https://example.com';
  const { default: sitemap } = await import('../../src/app/sitemap');
  assert.ok(sitemap().length > 0);
  assert.ok(sitemap().every(entry => !entry.url.includes('/about')));
});
test('text that carries meaning is --color-muted, not the decorative --color-line', () => {
  const rule = (file: string, selector: string) => new RegExp(`^${selector.replace(/[.]/g, '\.')} \{[^}]*\}`, 'm').exec(readFileSync(file, 'utf8'))?.[0] ?? '';
  assert.match(rule('src/styles/projects.css', '.archive-year h2'), /color: var\(--color-muted\)/);
  assert.match(rule('src/styles/home.css', '.experience-year-label'), /color: var\(--color-muted\)/);
  assert.match(rule('src/styles/home.css', '.experience-period'), /color: var\(--color-muted\)/);
  for (const [file, selector] of [['src/styles/projects.css', '.chapter-number'], ['src/styles/about.css', '.about-number']]) assert.match(rule(file, selector), /color: var\(--color-line\)/);
});

test('about and now follow the experience rule: published shows, drafts are hidden in production and flagged in development', async () => {
  const { aboutVisibility, nowVisibility, sectionVisibility } = await import('../../src/content/selectors');
  assert.deepEqual(aboutVisibility({ status: 'draft' }, true), { show: false });
  assert.deepEqual(aboutVisibility({ status: 'draft' }, false), { show: true, flag: 'draft' });
  assert.deepEqual(aboutVisibility({ status: 'published' }, true), { show: true });
  assert.deepEqual(nowVisibility({ status: 'draft', entries: ['x'] }, true), { show: false });
  assert.deepEqual(nowVisibility({ status: 'published', entries: [] }, true), { show: false }); // published but empty
  assert.deepEqual(nowVisibility({ status: 'published', entries: [] }, false), { show: true, flag: 'empty' });
  assert.deepEqual(nowVisibility({ status: 'draft', entries: [] }, false), { show: true, flag: 'draft' });
  assert.deepEqual(nowVisibility({ status: 'published', entries: ['x'] }, true), { show: true });
  // Real data: Experience and About are published, Now is a hidden draft (no `now` entry in production).
  const shown = (v: ReturnType<typeof sectionVisibility>) => Object.entries(v).filter(([, val]) => val.show).map(([id]) => id);
  assert.deepEqual(shown(sectionVisibility(experiences, true)), ['projects', 'experience', 'about']);
  // Explicit all-draft scenario: with no published experience, production keeps Selected work (and About while it is published).
  const drafts = experiences.map(item => ({ ...item, status: 'draft' as const }));
  assert.equal(sectionVisibility(drafts, true).experience.show, false);
  assert.deepEqual(sectionVisibility(drafts, false).experience, { show: true, flag: 'draft' });
});

test('nav and § numbers close the gap when sections are hidden', async () => {
  const { visibleSections, sectionNumber } = await import('../../src/components/shell/sections');
  const shown = { show: true }, hidden = { show: false };
  assert.deepEqual(visibleSections({ projects: shown, experience: hidden, about: hidden, now: hidden }).map(s => `${s.number}${s.id}`), ['01projects']);
  const some = { projects: shown, experience: hidden, about: shown, now: shown };
  assert.deepEqual(visibleSections(some).map(s => `${s.number}${s.id}`), ['01projects', '02about', '03now']);
  assert.equal(sectionNumber('about', some), '02');
  assert.equal(sectionNumber('experience', some), '');
});

test('og image: the file is a 1200x630 JPEG and every route gets it through pageMetadata, absolute only with SITE_ORIGIN', async () => {
  const jpeg = readFileSync('public/media/og-image.jpg');
  assert.equal(jpeg.readUInt16BE(0), 0xffd8);
  let size: [number, number] | undefined;
  for (let i = 2; i + 9 < jpeg.length && !size;) { // first SOF marker holds height, width
    const marker = jpeg[i + 1];
    if (marker === 0xc0 || marker === 0xc2) size = [jpeg.readUInt16BE(i + 7), jpeg.readUInt16BE(i + 5)];
    i += 2 + jpeg.readUInt16BE(i + 2);
  }
  assert.deepEqual(size, [1200, 630]);
  const { pageMetadata } = await import('../../src/lib/site');
  const call = () => pageMetadata({ title: 'T', description: 'D', path: '/projects/x' });
  delete process.env.SITE_ORIGIN;
  assert.equal((call().openGraph as { images?: unknown }).images, undefined); // no made-up domain
  process.env.SITE_ORIGIN = 'https://example.com';
  const og = call();
  assert.deepEqual((og.openGraph as { images: unknown[] }).images, [{ url: '/media/og-image.jpg', width: 1200, height: 630, alt: (og.openGraph as { images: { alt: string }[] }).images[0].alt }]);
  assert.deepEqual((og.twitter as { images: string[] }).images, ['/media/og-image.jpg']);
  assert.equal((og.twitter as { card: string }).card, 'summary_large_image');
  assert.equal((og.openGraph as { url: string }).url, '/projects/x'); // resolved against metadataBase (layout) = SITE_ORIGIN
  for (const file of ['src/app/page.tsx', 'src/app/projects/page.tsx', 'src/app/projects/[slug]/page.tsx', 'src/app/about/page.tsx']) assert.match(readFileSync(file, 'utf8'), /pageMetadata\(/, file);
});

test('every published project has a static detail route and a sitemap entry; slugs match CONTENT.md', async () => {
  process.env.SITE_ORIGIN = 'https://example.com';
  const { default: sitemap } = await import('../../src/app/sitemap');
  const urls = sitemap().map(entry => entry.url);
  const slugs = publishedSlugs(projects);
  assert.deepEqual(slugs.slice().sort(), ['chatbot-kkn-undip', 'dcf-2026', 'ftth-monitoring-dashboard', 'investsense-ai', 'rekan-wicara', 'walletx']);
  assert.match(readFileSync('src/app/projects/[slug]/page.tsx', 'utf8'), /generateStaticParams\(\) \{ return publishedSlugs\(projects\)/); // same source as the sitemap
  for (const slug of slugs) assert.ok(urls.includes(`https://example.com/projects/${slug}`), slug);
});

test('meta descriptions are cut at a sentence or word boundary within 160 characters', async () => {
  const { metaDescription, pageMetadata } = await import('../../src/lib/site');
  assert.equal(metaDescription('Short text.'), 'Short text.');
  for (const project of projects) {
    const text = metaDescription(project.summary ?? '');
    assert.ok(text.length <= 161, `${project.slug}: ${text.length}`);
    assert.ok(project.summary?.startsWith(text.replace(/…$/, '')), project.slug);
    assert.equal(pageMetadata({ title: 't', description: project.summary, path: '/x' }).description, text);
  }
});

test('published content carries no editorial markers and no phone number', async () => {
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { about } = await import('../../src/content/about');
  const published = JSON.stringify([projects.filter(p => p.status === 'published'), experiences.filter(e => e.status === 'published'), about]);
  assert.doesNotMatch(published, /\[[A-Za-z][^\]]*\]/, 'bracketed editorial note');
  assert.doesNotMatch(published, /\b(VERIFY|ISI|BUKAN DARI CV|dari PDF|Catatan|TODO|to add|sample)\b/i);
  const files = (dir: string): string[] => readdirSync(dir).flatMap(name => { const path = join(dir, name); return statSync(path).isDirectory() ? files(path) : /\.(tsx?|mdx?|css|json)$/.test(name) ? [path] : []; });
  for (const file of files('src')) assert.doesNotMatch(readFileSync(file, 'utf8'), /(?:\+62|\b08)[\s-]?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}/, `phone number in ${file}`);
});

test('selected work shows at most four projects, led by the featured one; the archive keeps all', async () => {
  const { selectedWork } = await import('../../src/content/selectors');
  const work = selectedWork(projects);
  assert.deepEqual([work.lead, ...work.rest].map(p => p?.slug), ['walletx', 'investsense-ai', 'rekan-wicara', 'dcf-2026']);
  assert.equal(projectsByYear(projects).flatMap(group => group.projects).length, 6);
});
