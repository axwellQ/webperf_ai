import * as fs from 'fs';
import * as path from 'path';
import { runLighthouse } from './lighthouse';
import { analyzeBundle } from './bundle';
import { generateRecommendations } from './recommendations';
import { generateReport } from './report';
import { PerfResult, PerfBudget, Recommendation, CLIOptions } from './types';
import { logger, formatBytes, formatTime } from './utils';

export class WebPerfAnalyzer {
  private options: CLIOptions;

  constructor(options: CLIOptions) {
    this.options = options;
  }

  async analyze(): Promise<void> {
    logger.start(`Analyzing ${this.options.url}`);

    try {
      // 1. Запускаем Lighthouse
      const lighthouseResult = await runLighthouse(
        this.options.url,
        this.options.device || 'mobile'
      );

      // 2. Анализируем сборку (если доступна)
      const bundleResult = await this.analyzeBundleIfAvailable();

      // 3. Загружаем бюджеты
      const budgets = this.loadBudgets();

      // 4. Формируем результат
      const result: PerfResult = {
        url: this.options.url,
        timestamp: new Date(),
        scores: {
          performance: lighthouseResult.performance * 100,
          accessibility: lighthouseResult.accessibility * 100,
          bestPractices: lighthouseResult.bestPractices * 100,
          seo: lighthouseResult.seo * 100
        },
        metrics: {
          fcp: lighthouseResult.fcp,
          lcp: lighthouseResult.lcp,
          cls: lighthouseResult.cls,
          tbt: lighthouseResult.tbt
        },
        bundle: bundleResult
      };

      // 5. Генерируем рекомендации
      const recommendations = generateRecommendations(result, budgets);

      // 6. Создаем отчет
      const report = generateReport(result, recommendations, budgets, this.options.format);

      // 7. Выводим результат
      console.log(report);

      // 8. Сохраняем если нужно
      if (this.options.save || this.options.output) {
        await this.saveResults(result, recommendations);
      }

      logger.success('Analysis complete!');

    } catch (error) {
      logger.error(`Analysis failed: ${error.message}`);
      process.exit(1);
    }
  }

  private async analyzeBundleIfAvailable() {
    const statsPaths = ['stats.json', 'dist/stats.json', 'build/stats.json'];

    for (const statsPath of statsPaths) {
      if (fs.existsSync(statsPath)) {
        return analyzeBundle(statsPath);
      }
    }

    return undefined;
  }

  private loadBudgets(): PerfBudget {
    if (this.options.budgets) {
      if (fs.existsSync(this.options.budgets)) {
        return JSON.parse(fs.readFileSync(this.options.budgets, 'utf-8'));
      }
    }

    // Дефолтные бюджеты
    return {
      fcp: 1800,     // 1.8 секунды
      lcp: 2500,     // 2.5 секунды
      cls: 0.1,      // CLS < 0.1
      tbt: 200,      // 200 мс
      bundle: 500000, // 500KB
      score: 90      // 90/100
    };
  }

  private async saveResults(result: PerfResult, recommendations: Recommendation[]) {
    const outputDir = this.options.output || './webperf-results';
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

    // Создаем папку если нужно
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Сохраняем JSON результат
    const jsonPath = path.join(outputDir, `result-${timestamp}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify({
      result,
      recommendations,
      budgets: this.loadBudgets()
    }, null, 2));

    // Сохраняем Markdown отчет
    const mdPath = path.join(outputDir, `report-${timestamp}.md`);
    const mdReport = generateReport(result, recommendations, this.loadBudgets(), 'markdown');
    fs.writeFileSync(mdPath, mdReport);

    logger.info(`Results saved to: ${outputDir}/`);
  }
}