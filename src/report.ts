import { PerfResult, PerfBudget, Recommendation } from './types';
import chalk from 'chalk';
import { formatBytes, formatTime, getScoreColor } from './utils';

export function generateReport(
  result: PerfResult,
  recommendations: Recommendation[],
  budgets: PerfBudget,
  format: string = 'console'
): string {
  if (format === 'json') {
    return JSON.stringify({ result, recommendations, budgets }, null, 2);
  }

  if (format === 'markdown') {
    return generateMarkdownReport(result, recommendations, budgets);
  }

  return generateConsoleReport(result, recommendations, budgets);
}

function generateConsoleReport(result: PerfResult, recommendations: Recommendation[], budgets: PerfBudget): string {
  let report = '\n';
  report += chalk.bold.blue('🚀 Web Performance Report\n');
  report += chalk.gray('═'.repeat(50)) + '\n\n';

  // Scores
  report += chalk.bold('📊 Performance Scores\n');
  report += chalk.gray('─'.repeat(30)) + '\n';
  report += `Performance:    ${getScoreColor(result.scores.performance)}\n`;
  report += `Accessibility:  ${getScoreColor(result.scores.accessibility)}\n`;
  report += `Best Practices: ${getScoreColor(result.scores.bestPractices)}\n`;
  report += `SEO:            ${getScoreColor(result.scores.seo)}\n\n`;

  // Core Web Vitals
  report += chalk.bold('🎯 Core Web Vitals\n');
  report += chalk.gray('─'.repeat(30)) + '\n';
  report += `FCP: ${formatTime(result.metrics.fcp)} (budget: ${formatTime(budgets.fcp || 1800)})\n`;
  report += `LCP: ${formatTime(result.metrics.lcp)} (budget: ${formatTime(budgets.lcp || 2500)})\n`;
  report += `CLS: ${result.metrics.cls.toFixed(3)} (budget: ${budgets.cls || 0.1})\n`;
  report += `TBT: ${formatTime(result.metrics.tbt)} (budget: ${formatTime(budgets.tbt || 200)})\n\n`;

  // Bundle info
  if (result.bundle) {
    report += chalk.bold('📦 Bundle Analysis\n');
    report += chalk.gray('─'.repeat(30)) + '\n';
    report += `Total Size: ${formatBytes(result.bundle.size)} (gzipped: ~${formatBytes(result.bundle.gzipped)})\n`;

    if (result.bundle.assets.length > 0) {
      report += chalk.gray('Largest assets:\n');
      result.bundle.assets.slice(0, 5).forEach(asset => {
        report += chalk.gray(`  ${asset.name}: ${formatBytes(asset.size)}\n`);
      });
    }
    report += '\n';
  }

  // Recommendations
  if (recommendations.length > 0) {
    report += chalk.bold('🎯 Top Recommendations\n');
    report += chalk.gray('═'.repeat(50)) + '\n';

    recommendations.slice(0, 5).forEach((rec, i) => {
      const emoji = rec.impact === 'high' ? '🔴' : rec.impact === 'medium' ? '🟡' : '🟢';
      report += `\n${emoji} ${chalk.bold(rec.title)}\n`;
      report += chalk.gray(`  ${rec.description}\n`);
      report += chalk.blue(`  Fix: ${rec.fix}\n`);

      if (rec.code) {
        report += chalk.gray('  ' + '─'.repeat(40) + '\n');
        report += chalk.gray(rec.code.split('\n').map(line => `  ${line}`).join('\n')) + '\n';
      }
    });

    if (recommendations.length > 5) {
      report += chalk.gray(`\n...and ${recommendations.length - 5} more recommendations\n`);
    }
  }

  return report;
}

function generateMarkdownReport(result: PerfResult, recommendations: Recommendation[], budgets: PerfBudget): string {
  // Аналогично, но в markdown формате
  return `# Web Performance Report\n\n...`;
}