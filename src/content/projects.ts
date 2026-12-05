export type Project = {
  slug: string;
  title: string;
  status: 'draft' | 'published';
  summary?: string;
  subtitle?: string;
  role?: string;
  technologies?: readonly string[];
  hero?: { src: string; alt: string; caption: string; width: number; height: number };
  year?: number;
  featuredOrder?: number;
  article?: string;
  repository?: string;
  live?: string;
  assets?: readonly string[];
  related?: readonly string[];
};

// Titles and ordering are approved design targets; project claims require evidence.
export const projects: readonly Project[] = [
  { slug: 'chatbot-kkn-undip', title: 'Chatbot KKN UNDIP', status: 'draft', featuredOrder: 1 },
  { slug: 'walletx', title: 'WalletX', status: 'draft', featuredOrder: 2 },
  { slug: 'ftth-monitoring-dashboard', title: 'FTTH Monitoring Dashboard', status: 'draft', featuredOrder: 3 },
  { slug: 'investsense-ai', title: 'InvestSense AI', status: 'draft', featuredOrder: 4 },
];
