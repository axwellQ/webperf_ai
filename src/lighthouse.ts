import puppeteer from 'puppeteer';
import lighthouse from 'lighthouse';

export interface LighthouseResult {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  fcp: number;
  lcp: number;
  cls: number;
  tbt: number;
}

export async function runLighthouse(url: string, device: 'mobile' | 'desktop'): Promise<LighthouseResult> {
  console.log(`🔍 Running Lighthouse analysis (${device})...`);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox']
  });

  try {
    const { lhr } = await lighthouse(url, {
      port: new URL(browser.wsEndpoint()).port,
      output: 'json',
      logLevel: 'info',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      formFactor: device,
      screenEmulation: {
        mobile: device === 'mobile',
        width: device === 'mobile' ? 375 : 1350,
        height: device === 'mobile' ? 667 : 940,
        deviceScaleFactor: 1
      }
    });

    return {
      performance: lhr.categories.performance.score || 0,
      accessibility: lhr.categories.accessibility.score || 0,
      bestPractices: lhr.categories['best-practices'].score || 0,
      seo: lhr.categories.seo.score || 0,
      fcp: lhr.audits['first-contentful-paint'].numericValue || 0,
      lcp: lhr.audits['largest-contentful-paint'].numericValue || 0,
      cls: lhr.audits['cumulative-layout-shift'].numericValue || 0,
      tbt: lhr.audits['total-blocking-time'].numericValue || 0
    };

  } finally {
    await browser.close();
  }
}