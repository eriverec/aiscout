import pc from 'picocolors';

/**
 * Formats bytes to human-readable size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(val >= 100 || i < 2 ? 0 : 1)} ${units[i]}`;
}

/**
 * Status badge with Astro-style formatting
 */
export function getStatusBadge(status: 'running' | 'installed' | 'not_found'): string {
  switch (status) {
    case 'running':
      return pc.bgGreen(pc.black(' ACTIVE ')) + ' ' + pc.green('Running');
    case 'installed':
      return pc.bgCyan(pc.black(' READY ')) + ' ' + pc.cyan('Installed');
    default:
      return pc.dim('Not detected');
  }
}

/**
 * Astro-like subtle path formatting
 */
export function formatPath(rawPath: string): string {
  return pc.dim(rawPath);
}

/**
 * Truncate strings nicely
 */
export function truncate(str: string, maxLen: number = 60): string {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen - 3) + '...' : str;
}
