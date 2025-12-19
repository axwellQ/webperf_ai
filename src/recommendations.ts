import { PerfResult, PerfBudget, Recommendation } from './types';

export function generateRecommendations(result: PerfResult, budgets: PerfBudget): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // 1. Проверяем Core Web Vitals
  if (result.metrics.fcp > (budgets.fcp || 1800)) {
    recommendations.push({
      id: 'slow-fcp',
      title: 'Slow First Contentful Paint',
      description: `FCP is ${result.metrics.fcp}ms (budget: ${budgets.fcp}ms)`,
      impact: 'high',
      savings: Math.round(result.metrics.fcp - (budgets.fcp || 1800)),
      category: 'rendering',
      fix: 'Remove render-blocking resources, optimize critical CSS',
      code: '<!-- Preload critical resources -->\n<link rel="preload" href="critical.css" as="style">'
    });
  }

  if (result.metrics.lcp > (budgets.lcp || 2500)) {
    recommendations.push({
      id: 'slow-lcp',
      title: 'Slow Largest Contentful Paint',
      description: `LCP is ${result.metrics.lcp}ms (budget: ${budgets.lcp}ms)`,
      impact: 'high',
      savings: Math.round(result.metrics.lcp - (budgets.lcp || 2500)),
      category: 'images',
      fix: 'Optimize largest contentful image, use next-gen formats',
      code: '// Convert to WebP\n<img src="image.webp" loading="lazy" decoding="async">'
    });
  }

  // 2. Проверяем bundle size
  if (result.bundle && result.bundle.size > (budgets.bundle || 500000)) {
    const sizeKB = Math.round(result.bundle.size / 1024);
    const budgetKB = Math.round((budgets.bundle || 500000) / 1024);

    recommendations.push({
      id: 'large-bundle',
      title: 'Large JavaScript Bundle',
      description: `Bundle size is ${sizeKB}KB (budget: ${budgetKB}KB)`,
      impact: 'high',
      savings: sizeKB - budgetKB,
      category: 'javascript',
      fix: 'Implement code splitting, remove unused code',
      code: '// Use dynamic imports\nconst Component = React.lazy(() => import("./Component"));'
    });

    // Добавляем конкретные рекомендации по самым большим файлам
    result.bundle.assets.slice(0, 3).forEach(asset => {
      const assetKB = Math.round(asset.size / 1024);
      if (assetKB > 100) { // Если файл больше 100KB
        recommendations.push({
          id: `large-asset-${asset.name}`,
          title: `Large ${asset.type} File`,
          description: `${asset.name} is ${assetKB}KB`,
          impact: 'medium',
          savings: Math.round(assetKB * 0.5), // Предполагаем 50% оптимизацию
          category: asset.type.toLowerCase(),
          fix: `Optimize ${asset.type.toLowerCase()} file`,
          code: asset.type === 'Image'
            ? '// Compress with sharp or imagemin'
            : '// Minify and compress with terser'
        });
      }
    });
  }

  // 3. Проверяем общий score
  if (result.scores.performance < (budgets.score || 90)) {
    recommendations.push({
      id: 'low-performance',
      title: 'Low Performance Score',
      description: `Performance score is ${Math.round(result.scores.performance)}/100`,
      impact: 'medium',
      savings: 100 - result.scores.performance,
      category: 'overall',
      fix: 'Implement all recommendations above',
      code: undefined
    });
  }

  // Сортируем по важности и экономии
  return recommendations.sort((a, b) => {
    const impactOrder = { high: 3, medium: 2, low: 1 };
    return impactOrder[b.impact] - impactOrder[a.impact] || b.savings - a.savings;
  });
}