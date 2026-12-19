import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __envDir = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT_DIR = path.resolve(__envDir, '..');

const KEY_CANDIDATES = [
  'GEMINI_API_KEY',
  'GOOGLE_API_KEY',
  'GOOGLE_GENERATIVE_AI_API_KEY',
  'VITE_GEMINI_API_KEY',
] as const;

const PLACEHOLDER_VALUES = new Set(['', 'MY_GEMINI_API_KEY', 'YOUR_API_KEY', 'YOUR_GEMINI_API_KEY']);

function getCandidateEnvFiles(): string[] {
  const cwd = process.cwd();
  const candidates = [
    path.resolve(APP_ROOT_DIR, '.env.local'),
    path.resolve(APP_ROOT_DIR, '.env.production'),
    path.resolve(APP_ROOT_DIR, '.env'),
    path.resolve(cwd, '.env.local'),
    path.resolve(cwd, '.env.production'),
    path.resolve(cwd, '.env'),
  ];
  return Array.from(new Set(candidates));
}

function cleanValue(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  return PLACEHOLDER_VALUES.has(trimmed) ? '' : trimmed;
}

export function readEnvFilesMap(): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const filePath of getCandidateEnvFiles()) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
      const parsed = dotenv.parse(raw);
      for (const [rawKey, rawVal] of Object.entries(parsed)) {
        const key = rawKey.replace(/^\uFEFF/, '').trim();
        const val = typeof rawVal === 'string' ? rawVal.trim() : '';
        if (key && val && !merged[key]) {
          merged[key] = val;
        }
      }
    } catch {
      // Ignore unreadable env files
    }
  }
  return merged;
}

export function hydrateProcessEnvFromFiles(): void {
  const fileValues = readEnvFilesMap();
  for (const [key, val] of Object.entries(fileValues)) {
    const existing = process.env[key];
    if (!existing || !existing.trim() || PLACEHOLDER_VALUES.has(existing.trim())) {
      process.env[key] = val;
    }
  }
}

export function resolveGeminiApiKey(): string {
  for (const name of KEY_CANDIDATES) {
    const found = cleanValue(process.env[name]);
    if (found) return found;
  }

  // Fallback: re-read .env files on disk (handles hot edits on CloudPanel/PM2 without --update-env)
  const fileValues = readEnvFilesMap();
  for (const name of KEY_CANDIDATES) {
    const found = cleanValue(fileValues[name]);
    if (found) {
      process.env.GEMINI_API_KEY = found;
      return found;
    }
  }

  return '';
}

// Run immediately on module import so all subsequent imports (e.g., storage.ts) see loaded env vars
hydrateProcessEnvFromFiles();
