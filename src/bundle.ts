import * as fs from 'fs';
import * as path from 'path';
import { gzipSizeSync } from 'gzip-size';

export interface BundleAnalysis {
  size: number;
  gzipped: number;
  assets: Array<{
    name: string;
    size: number;
    type: string;
  }>;
}

export async function analyzeBundle(statsPath: string): Promise<BundleAnalysis> {
  const stats = JSON.parse(fs.readFileSync(statsPath, 'utf-8'));

  let totalSize = 0;
  const assets: BundleAnalysis['assets'] = [];

  // Анализируем assets если они есть
  if (stats.assets) {
    for (const asset of stats.assets) {
      const assetPath = path.join(path.dirname(statsPath), asset.name);
      let size = asset.size || 0;
      let gzipped = size;

      // Пытаемся посчитать gzip размер
      if (fs.existsSync(assetPath)) {
        try {
          const content = fs.readFileSync(assetPath);
          gzipped = gzipSizeSync(content);
        } catch {
          // Игнорируем ошибки
        }
      }

      assets.push({
        name: asset.name,
        size,
        type: getAssetType(asset.name)
      });

      totalSize += size;
    }
  }

  // Сортируем по размеру
  assets.sort((a, b) => b.size - a.size);

  // Считаем общий gzip размер (примерно)
  const totalGzipped = assets.reduce((sum, asset) => {
    return sum + (asset.size > 0 ? asset.size * 0.3 : 0); // ~30% сжатие
  }, 0);

  return {
    size: totalSize,
    gzipped: Math.round(totalGzipped),
    assets: assets.slice(0, 10) // Только топ-10
  };
}

function getAssetType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();

  if (ext === '.js') return 'JavaScript';
  if (ext === '.css') return 'CSS';
  if (['.png', '.jpg', '.jpeg', '.webp', '.avif'].includes(ext)) return 'Image';
  if (['.woff', '.woff2', '.ttf'].includes(ext)) return 'Font';
  if (ext === '.svg') return 'SVG';

  return 'Other';
}