import { en } from './locales/en';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { ru } from './locales/ru';
import { zh } from './locales/zh';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  type Locale,
  type TranslationDictionary,
  type TranslationKey,
  type TranslationParams,
} from './types';

export { LOCALE_META, SUPPORTED_LOCALES };
export type { Locale, TranslationDictionary, TranslationKey, TranslationParams };

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en,
  zh,
  ru,
  ja,
  ko,
};

export function isSupportedLocale(value: unknown): value is Locale {
  return (
    value === 'zh' ||
    value === 'en' ||
    value === 'ru' ||
    value === 'ja' ||
    value === 'ko'
  );
}

/**
 * Maps any BCP-47 or Chrome locale tag (e.g. `zh-CN`, `zh_CN`, `ru-RU`, `ja`, `ko-KR`)
 * onto one of our 5 supported locales, returning `null` for unrecognized tags.
 */
export function normalizeLocale(input: string | null | undefined): Locale | null {
  if (!input || typeof input !== 'string') return null;
  const lower = input.trim().toLowerCase().replace(/_/g, '-');
  if (!lower) return null;

  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh';
  if (lower === 'ru' || lower.startsWith('ru-')) return 'ru';
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja';
  if (lower === 'ko' || lower.startsWith('ko-')) return 'ko';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';

  return null;
}

/**
 * Detects the best initial locale from Chrome's `chrome.i18n.getUILanguage()`
 * or `navigator.languages` / `navigator.language`, falling back to `'en'`.
 */
export function detectBrowserLocale(): Locale {
  if (
    typeof chrome !== 'undefined' &&
    typeof chrome.i18n !== 'undefined' &&
    typeof chrome.i18n.getUILanguage === 'function'
  ) {
    try {
      const chromeLang = normalizeLocale(chrome.i18n.getUILanguage());
      if (chromeLang) return chromeLang;
    } catch {
      // Fall through to navigator detection
    }
  }

  if (typeof navigator !== 'undefined') {
    const candidates: string[] = [];
    if (Array.isArray(navigator.languages)) {
      candidates.push(...navigator.languages);
    }
    if (typeof navigator.language === 'string') {
      candidates.push(navigator.language);
    }

    for (const candidate of candidates) {
      const matched = normalizeLocale(candidate);
      if (matched) return matched;
    }
  }

  return 'en';
}

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  const dictionary = TRANSLATIONS[locale] ?? TRANSLATIONS.en;
  const template = dictionary[key];
  if (!params) return template;

  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token: string) => {
    if (Object.prototype.hasOwnProperty.call(params, token)) {
      return String(params[token]);
    }
    return match;
  });
}
