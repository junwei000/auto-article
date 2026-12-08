import { isSupportedLocale, type Locale } from './index';

export const LOCALE_STORAGE_KEY = 'auto-article:locale:v1';

function hasChromeLocalStorage(): boolean {
  return (
    typeof chrome !== 'undefined' &&
    typeof chrome.storage !== 'undefined' &&
    typeof chrome.storage.local !== 'undefined' &&
    typeof chrome.storage.local.get === 'function' &&
    typeof chrome.storage.local.set === 'function'
  );
}

/**
 * Synchronous read from `window.localStorage` for instant initial hydration
 * outside Chrome extension storage contexts.
 */
export function readSyncLocalStorageLocale(): Locale | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(raw) ? raw : null;
  } catch {
    return null;
  }
}

export async function loadSavedLocale(): Promise<Locale | null> {
  if (hasChromeLocalStorage()) {
    try {
      const result = await chrome.storage.local.get(LOCALE_STORAGE_KEY);
      const saved = result?.[LOCALE_STORAGE_KEY];
      return isSupportedLocale(saved) ? saved : null;
    } catch {
      return null;
    }
  }

  return readSyncLocalStorageLocale();
}

export async function saveLocale(locale: Locale): Promise<void> {
  if (hasChromeLocalStorage()) {
    try {
      await chrome.storage.local.set({ [LOCALE_STORAGE_KEY]: locale });
    } catch {
      // Ignore storage write errors
    }
    return;
  }

  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota errors in private browsing
  }
}
