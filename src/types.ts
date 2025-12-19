export interface PerfBudget {
  fcp?: number;      // First Contentful Paint (ms)
  lcp?: number;      // Largest Contentful Paint (ms)
  cls?: number;      // Cumulative Layout Shift
  tbt?: number;      // Total Blocking Time (ms)
  bundle?: number;   // Bundle size (bytes)
  score?: number;    // Lighthouse score (0-100)
}

export interface PerfResult {
  url: string;
  timestamp: Date;
  scores: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };
  metrics: {
    fcp: number;
    lcp: number;
    cls: number;
    tbt: number;
  };
  bundle?: {
    size: number;
    gzipped: number;
    assets: Array<{
      name: string;
      size: number;
      type: string;
    }>;
  };
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  savings: number;
  category: string;
  fix: string;
  code?: string;
}

export interface CLIOptions {
  url: string;
  output?: string;
  budgets?: string;
  device?: 'mobile' | 'desktop';
  format?: 'console' | 'json' | 'markdown';
  save?: boolean;
}