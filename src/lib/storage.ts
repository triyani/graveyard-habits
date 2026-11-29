// Storage layer — only this file touches localStorage.
// Key: graveyard-habits:v1
// Value: { version: 1, habits: Habit[] }

import type { Habit } from './habits';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const STORAGE_KEY = 'graveyard-habits:v1';
const CURRENT_VERSION = 1;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type StoragePayload = {
  version: 1;
  habits: Habit[];
};

/** Returned when the stored data is present but cannot be parsed or has an
 *  unknown version. The raw string is preserved so we can offer recovery. */
export type BadFormatState = {
  kind: 'bad-format';
  raw: string;
};

export type LoadResult =
  | { kind: 'ok'; habits: Habit[] }
  | { kind: 'empty' }
  | BadFormatState;

// ---------------------------------------------------------------------------
// Load
// ---------------------------------------------------------------------------

/**
 * Load habits from localStorage.
 *
 * Returns:
 *   { kind: 'ok', habits }   — data loaded and validated
 *   { kind: 'empty' }        — nothing stored yet
 *   { kind: 'bad-format', raw } — data present but unreadable / unknown version
 *
 * NEVER silently deletes unreadable data; the caller must call resetStorage()
 * explicitly after showing the user a warning.
 */
export function loadStorage(): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // localStorage not available (e.g. private mode quota error).
    return { kind: 'empty' };
  }

  if (raw === null) return { kind: 'empty' };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: 'bad-format', raw };
  }

  if (!isValidPayload(parsed)) {
    return { kind: 'bad-format', raw };
  }

  return { kind: 'ok', habits: parsed.habits };
}

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------

/** Persist the full habit list. */
export function saveStorage(habits: Habit[]): void {
  const payload: StoragePayload = { version: CURRENT_VERSION, habits };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Quota exceeded or storage unavailable — fail silently; the UI should
    // handle this if needed but we do not crash.
  }
}

// ---------------------------------------------------------------------------
// Reset (explicit, destructive — call only after user confirmation)
// ---------------------------------------------------------------------------

/** Remove the stored data entirely. Only call after the user has confirmed. */
export function resetStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Alias used by the UI's "Clear all data" flow. */
export const clearAll = resetStorage;

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

/**
 * Trigger a JSON file download of the current stored data.
 * Falls back gracefully when no data is stored.
 */
export function exportJson(habits: Habit[]): void {
  const payload: StoragePayload = { version: CURRENT_VERSION, habits };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'graveyard-habits.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Validation helpers (private)
// ---------------------------------------------------------------------------

function isValidPayload(value: unknown): value is StoragePayload {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  if (obj['version'] !== CURRENT_VERSION) return false;
  if (!Array.isArray(obj['habits'])) return false;
  return (obj['habits'] as unknown[]).every(isValidHabit);
}

function isValidHabit(value: unknown): value is Habit {
  if (typeof value !== 'object' || value === null) return false;
  const h = value as Record<string, unknown>;
  return (
    typeof h['id'] === 'string' &&
    typeof h['name'] === 'string' &&
    typeof h['icon'] === 'string' &&
    typeof h['color'] === 'string' &&
    typeof h['createdAt'] === 'string' &&
    Array.isArray(h['checkIns']) &&
    (h['checkIns'] as unknown[]).every((d) => typeof d === 'string') &&
    typeof h['archived'] === 'boolean'
  );
}
