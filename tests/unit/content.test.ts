import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Project } from '../../src/content/projects';
import { validateExperiences, validateProjects } from '../../src/content/validation';
import { experiences } from '../../src/content/experiences';
import { projects } from '../../src/content/projects';
import { featuredProjects, projectBySlug, projectsByYear, publishedProjects, publishedSlugs, relatedProjects } from '../../src/content/selectors';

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
  check([{ ...entries[0], article: undefined }], /missing summary, year or article/);
  check([{ ...entries[0], assets: ['public/../secret'] }], /asset/);
});
test('experience relationships must refer to a known project', () => {
  assert.doesNotThrow(() => validateExperiences(experiences, projects));
  assert.throws(() => validateExperiences([{ ...experiences[0], relatedProject: 'unknown' }], projects), /related project/);
  assert.throws(() => validateExperiences([{ ...experiences[0], status: 'published' }], projects), /missing narrative/);
  assert.doesNotThrow(() => validateExperiences([{ ...experiences[0], status: 'published', problem: 'Fixture', approach: 'Fixture', outcome: 'Fixture' }], projects));
});
