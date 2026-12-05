import type { Project } from './projects';
export const phase3Fixtures: readonly Project[] = [
  { slug: 'phase3-fixture', title: 'A synthetic project for testing editorial article routes', status: 'published', summary: 'A test-only article used to inspect typography and layout.', year: 2025, article: 'src/content/articles/phase3-fixture.mdx', related: ['sample-index'], hero: { src: '/images/project-image-unavailable.svg', alt: 'Neutral placeholder for fixture', caption: 'Synthetic fixture image, not a project screenshot.', width: 960, height: 540 } },
  { slug: 'sample-index', title: 'A second example', status: 'published', summary: 'A shorter synthetic entry for grouping and layout.', year: 2024, article: 'src/content/articles/sample-index.mdx' },
  { slug: 'hidden-draft', title: 'Hidden test draft', status: 'draft' },
];
