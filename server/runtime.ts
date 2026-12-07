import fs from 'node:fs';
import path from 'node:path';

export type ListenTarget = number | string;

/**
 * Resolves process.env.PORT for both standard TCP ports (3000, 8080)
 * and LiteSpeed/Passenger UNIX sockets or Windows named pipes.
 */
export function resolveListenTarget(rawPort: string | undefined, fallbackPort = 3000): ListenTarget {
  const trimmed = typeof rawPort === 'string' ? rawPort.trim() : '';
  if (!trimmed) {
    return fallbackPort;
  }

  if (/^\d+$/.test(trimmed)) {
    const parsed = Number(trimmed);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535) {
      return parsed;
    }
    return fallbackPort;
  }

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('\\\\.\\pipe\\') ||
    trimmed.includes('.sock')
  ) {
    return trimmed;
  }

  return fallbackPort;
}

export interface ServerRuntimeResolution {
  isProd: boolean;
  distDir: string;
  hasDistIndex: boolean;
}

export function isTypeScriptEntry(filePath: string): boolean {
  return /\.(ts|tsx|mts|cts)$/i.test(filePath);
}

export function resolveDistDirectory(candidates: string[]): { distDir: string; hasDistIndex: boolean } {
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (fs.existsSync(path.join(resolved, 'index.html'))) {
      return { distDir: resolved, hasDistIndex: true };
    }
  }
  const fallback = candidates[0] ? path.resolve(candidates[0]) : path.resolve('dist');
  return { distDir: fallback, hasDistIndex: false };
}

export function resolveServerMode(options: {
  currentFile: string;
  nodeEnv?: string;
  hasDistIndex: boolean;
}): boolean {
  if (options.nodeEnv === 'production') {
    return true;
  }
  if (!isTypeScriptEntry(options.currentFile)) {
    return true;
  }
  if (options.nodeEnv === 'development') {
    return false;
  }
  return false;
}
