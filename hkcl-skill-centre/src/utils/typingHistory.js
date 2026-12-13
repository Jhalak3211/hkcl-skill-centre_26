/**
 * LocalStorage persistence for HKCL Typing Master practice history.
 * Modularized so it can be replaced or extended in future versions.
 */

const STORAGE_KEY = 'hkcl_typing_practice_history_v1';
const MAX_HISTORY_ENTRIES = 20;

export function loadPracticeHistory() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePracticeResult(entry) {
  if (typeof window === 'undefined') return [];
  const current = loadPracticeHistory();
  const next = [entry, ...current].slice(0, MAX_HISTORY_ENTRIES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully.
  }
  return next;
}

export function clearPracticeHistory() {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
  return [];
}
