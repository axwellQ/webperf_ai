import chalk from 'chalk';
import ora from 'ora';

const spinner = ora();

export const logger = {
  start: (text: string) => spinner.start(text),
  info: (text: string) => spinner.info(text),
  success: (text: string) => spinner.succeed(text),
  error: (text: string) => spinner.fail(text),
  stop: () => spinner.stop()
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function getScoreColor(score: number): string {
  if (score >= 90) return chalk.green(`${score} 🎉`);
  if (score >= 50) return chalk.yellow(`${score} ⚠️`);
  return chalk.red(`${score} 🚨`);
}