import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { execSync } from 'node:child_process';

export const USER_PROFILE = process.env.USERPROFILE || process.env.HOME || 'C:\\Users\\Default';
export const LOCAL_APP_DATA = process.env.LOCALAPPDATA || path.join(USER_PROFILE, 'AppData', 'Local');
export const ROAMING_APP_DATA = process.env.APPDATA || path.join(USER_PROFILE, 'AppData', 'Roaming');
export const PROGRAM_FILES = process.env.ProgramFiles || 'C:\\Program Files';
export const PROGRAM_FILES_X86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';

/**
 * Checks if path exists synchronously without throwing
 */
export function exists(filePath: string): boolean {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}

/**
 * Safely lists directory contents
 */
export function safeReadDir(dirPath: string): string[] {
  try {
    if (!fs.existsSync(dirPath)) return [];
    return fs.readdirSync(dirPath);
  } catch {
    return [];
  }
}

/**
 * Searches for an executable using 'where.exe' or PATH lookup
 */
export function findExecutable(exeName: string): string | null {
  try {
    const cmd = process.platform === 'win32' ? `where.exe ${exeName}` : `which ${exeName}`;
    const output = execSync(cmd, { stdio: ['pipe', 'pipe', 'ignore'], encoding: 'utf-8' }).trim();
    const lines = output.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return lines.length > 0 ? lines[0] : null;
  } catch {
    return null;
  }
}

/**
 * Checks if a TCP port is responding locally (e.g. 11434 for Ollama, 1234 for LM Studio)
 */
export async function isPortActive(port: number, host: string = '127.0.0.1', timeoutMs: number = 400): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let isConnected = false;

    socket.setTimeout(timeoutMs);

    socket.on('connect', () => {
      isConnected = true;
      socket.destroy();
      resolve(true);
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });

    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });

    try {
      socket.connect(port, host);
    } catch {
      resolve(false);
    }
  });
}

/**
 * Recursively calculates folder size in bytes and number of files
 */
export function getFolderSize(dirPath: string, maxFiles: number = 50000): { sizeBytes: number; fileCount: number } {
  let sizeBytes = 0;
  let fileCount = 0;

  if (!exists(dirPath)) {
    return { sizeBytes: 0, fileCount: 0 };
  }

  function walk(current: string) {
    if (fileCount > maxFiles) return; // avoid infinite or sluggish loops on system dirs
    try {
      const stats = fs.statSync(current);
      if (stats.isFile()) {
        sizeBytes += stats.size;
        fileCount++;
        return;
      }
      if (stats.isDirectory()) {
        const entries = fs.readdirSync(current);
        for (const entry of entries) {
          walk(path.join(current, entry));
        }
      }
    } catch {
      // Ignore permission denied or locked files
    }
  }

  try {
    walk(dirPath);
  } catch {
    // ignore
  }

  return { sizeBytes, fileCount };
}
