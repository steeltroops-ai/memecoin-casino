export * from './accounts';
export * from './errors';
export * from './globalErrorHandler';
export * from './securityUtils';
export { cacheManager } from './cache';

/**
 * Format token amount with proper decimals
 */
export function formatTokenAmount(amount: number, decimals: number = 9): string {
  const divisor = Math.pow(10, decimals);
  const formatted = amount / divisor;
  
  if (formatted === 0) return '0';
  if (formatted < 0.001) return '<0.001';
  if (formatted < 1) return formatted.toFixed(3);
  if (formatted < 1000) return formatted.toFixed(2);
  if (formatted < 1000000) return (formatted / 1000).toFixed(1) + 'K';
  if (formatted < 1000000000) return (formatted / 1000000).toFixed(1) + 'M';
  return (formatted / 1000000000).toFixed(1) + 'B';
}

/**
 * Format regular numbers with commas
 */
export function formatNumber(num: number): string {
  if (num === 0) return '0';
  if (Math.abs(num) < 0.01) return num.toFixed(6);
  if (Math.abs(num) < 1) return num.toFixed(4);
  if (Math.abs(num) < 1000) return num.toFixed(2);
  return num.toLocaleString();
}

/**
 * Format percentage with proper decimals
 */
export function formatPercentage(value: number): string {
  if (value === 0) return '0%';
  if (Math.abs(value) < 0.01) return '<0.01%';
  return value.toFixed(2) + '%';
}