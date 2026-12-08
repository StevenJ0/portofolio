import type { Project } from './projects';

// Dev-only fixtures that mirror the Figma V3 frames (43:90 archive, 45:94 WalletX, 48:208 pending); domains from V5 149:89.
// Copy is taken from the design to measure layout. It is illustrative, unverified and never part of the production registry.
const figmaImage = { src: '/images/project-image-unavailable.svg', alt: 'Placeholder for the Figma figure crop (the original asset is not in this repository).', caption: '01 / Original WalletX Telegram flow: creating a category and recording an expense. Cropped from the public portfolio asset.', width: 600, height: 300 } as const;

export const figmaFixtures: readonly Project[] = [
  { slug: 'fixture-chatbot-kkn-undip', category: 'AI assistant', title: 'Chatbot KKN UNDIP', status: 'published', year: 2026, featuredOrder: 1, summary: 'An AI assistant that helps students find KKN procedures through source-grounded answers.' },
  { slug: 'fixture-walletx', category: 'personal finance', title: 'WalletX', status: 'published', year: 2026, featuredOrder: 2, summary: 'A personal finance assistant built with Go, Telegram, and applied AI.', subtitle: 'Building a reliable personal finance assistant with Go.', type: 'Personal project · backend engineering', role: 'Backend developer', technologies: ['Go', 'PostgreSQL', 'Redis', 'Telegram', 'AI'], repository: 'https://github.com/', hero: figmaImage, article: 'src/content/articles/fixture-walletx.mdx' },
  { slug: 'fixture-ftth-monitoring-dashboard', category: 'network operations', title: 'FTTH Monitoring Dashboard', status: 'published', year: 2026, featuredOrder: 3, summary: 'An operational dashboard for fiber network projects, built during my Telkom Indonesia internship.' },
  { slug: 'fixture-investsense-ai', category: 'investment analytics', title: 'InvestSense AI', status: 'published', year: 2026, featuredOrder: 4, summary: 'An investment analytics platform connecting market data, backend services, and AI.' },
  { slug: 'fixture-diponegoro-chemistry-fair-2026', category: 'event platform', title: 'Diponegoro Chemistry Fair 2026', status: 'published', year: 2026, summary: 'A registration portal and computer-based testing environment for a university chemistry event.' },
  { slug: 'fixture-rekan-wicara', category: 'accessibility', title: 'Rekan Wicara', status: 'published', year: 2026, summary: 'An articulation-practice companion with audio and visual feedback for deaf users.' },
  { slug: 'fixture-warnaajar', category: 'accessibility', title: 'WarnaAjar', status: 'published', year: 2026, summary: 'A tool for adapting learning visuals with patterns for color-vision accessibility.' },
  { slug: 'fixture-diponegoro-chemistry-fair-2025', category: 'event hub', title: 'Diponegoro Chemistry Fair 2025', status: 'published', year: 2025, summary: 'An event information hub for chemistry fair participants.' },
];
