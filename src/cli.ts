import { Command } from 'commander';
import { WebPerfAnalyzer } from './analyzer';
import { CLIOptions } from './types';

const program = new Command();

program
  .name('webperf')
  .description('Lightweight web performance analyzer with AI recommendations')
  .version('1.0.0');

program
  .command('analyze')
  .description('Analyze website performance')
  .argument('<url>', 'URL to analyze')
  .option('-o, --output <path>', 'Output directory for reports')
  .option('-b, --budgets <file>', 'Path to budgets JSON file')
  .option('-d, --device <type>', 'Device type (mobile|desktop)', 'mobile')
  .option('-f, --format <type>', 'Output format (console|json|markdown)', 'console')
  .option('--save', 'Save results to file', false)
  .action(async (url, options) => {
    const analyzer = new WebPerfAnalyzer({
      url,
      output: options.output,
      budgets: options.budgets,
      device: options.device as 'mobile' | 'desktop',
      format: options.format as any,
      save: options.save
    });
    
    await analyzer.analyze();
  });

program.parse();