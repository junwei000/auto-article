import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getSampleArticles } from '../../data/samples';
import {
  detectBrowserLocale,
  LOCALE_META,
  normalizeLocale,
  SUPPORTED_LOCALES,
  translate,
  TRANSLATIONS,
  type Locale,
  type TranslationKey,
} from '../index';
import {
  loadSavedLocale,
  LOCALE_STORAGE_KEY,
  readSyncLocalStorageLocale,
  saveLocale,
} from '../storage';

function extractPlaceholders(template: string): string[] {
  const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? [];
  return [...new Set(matches)].sort();
}

describe('i18n dictionary integrity across all 5 locales', () => {
  const referenceKeys = Object.keys(TRANSLATIONS.en).sort() as TranslationKey[];

  it('includes all 5 required locales with native metadata', () => {
    expect([...SUPPORTED_LOCALES].sort()).toEqual(['en', 'ja', 'ko', 'ru', 'zh']);
    for (const locale of SUPPORTED_LOCALES) {
      expect(LOCALE_META[locale].nativeLabel.trim().length).toBeGreaterThan(0);
      expect(LOCALE_META[locale].htmlLang.trim().length).toBeGreaterThan(0);
    }
  });

  it('guarantees 100% key parity, non-empty values, and matching interpolation placeholders', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const dict = TRANSLATIONS[locale];
      const keys = Object.keys(dict).sort() as TranslationKey[];
      expect(keys).toEqual(referenceKeys);

      for (const key of referenceKeys) {
        const value = dict[key];
        expect(typeof value).toBe('string');
        expect(value.trim().length, `${locale}.${key} should not be empty`).toBeGreaterThan(0);

        const expectedPlaceholders = extractPlaceholders(TRANSLATIONS.en[key]);
        const actualPlaceholders = extractPlaceholders(value);
        expect(
          actualPlaceholders,
          `Placeholder mismatch for ${locale}.${key}`,
        ).toEqual(expectedPlaceholders);
      }
    }
  });

  it('contains zero Chinese CJK characters in en, ru, and ko UI dictionaries', () => {
    const cjkIdeograph = /[\u4E00-\u9FFF]/;
    for (const locale of ['en', 'ru', 'ko'] as const) {
      const dict = TRANSLATIONS[locale];
      for (const key of referenceKeys) {
        expect(
          cjkIdeograph.test(dict[key]),
          `Unexpected CJK character in ${locale}.${key}: ${dict[key]}`,
        ).toBe(false);
      }
    }
  });

  it('interpolates placeholders cleanly via translate()', () => {
    expect(translate('en', 'header.publishAll', { count: 3 })).toBe('Publish All (3)');
    expect(translate('zh', 'header.publishAll', { count: 3 })).toBe('一键发布 (3)');
    expect(translate('ru', 'header.publishAll', { count: 3 })).toBe('Опубликовать (3)');
    expect(translate('ja', 'header.publishAll', { count: 3 })).toBe('一括公開 (3)');
    expect(translate('ko', 'header.publishAll', { count: 3 })).toBe('일괄 발행 (3)');
  });

  it('provides complete localized sample articles for every locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const samples = getSampleArticles(locale);
      for (const platform of ['devto', 'medium', 'substack', 'ameba'] as const) {
        expect(samples[platform].title.trim().length).toBeGreaterThan(10);
        expect(samples[platform].body.trim().length).toBeGreaterThan(50);
        expect(samples[platform].tags.length).toBeGreaterThan(0);
      }
      expect(samples.ameba.seoTitle.trim().length).toBeGreaterThan(5);
      expect(samples.ameba.publishMode).toBe('draft');
    }
  });
});

describe('browser locale detection and persistence', () => {
  const originalLanguage = navigator.language;
  const originalLanguages = navigator.languages;

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Object.defineProperty(navigator, 'language', {
      value: originalLanguage,
      configurable: true,
    });
    Object.defineProperty(navigator, 'languages', {
      value: originalLanguages,
      configurable: true,
    });
  });

  it('normalizes BCP-47 and Chrome locale codes accurately', () => {
    const cases: Array<[string, Locale | null]> = [
      ['zh', 'zh'],
      ['zh-CN', 'zh'],
      ['zh_CN', 'zh'],
      ['zh-TW', 'zh'],
      ['en', 'en'],
      ['en-US', 'en'],
      ['ru', 'ru'],
      ['ru-RU', 'ru'],
      ['ja', 'ja'],
      ['ja-JP', 'ja'],
      ['ko', 'ko'],
      ['ko-KR', 'ko'],
      ['fr-FR', null],
      ['', null],
    ];

    for (const [input, expected] of cases) {
      expect(normalizeLocale(input)).toBe(expected);
    }
  });

  it('detects locale from chrome.i18n.getUILanguage when available', () => {
    vi.stubGlobal('chrome', {
      i18n: {
        getUILanguage: () => 'ru-RU',
      },
    });
    expect(detectBrowserLocale()).toBe('ru');
  });

  it('falls back to navigator.languages and defaults unknown locales to en', () => {
    Object.defineProperty(navigator, 'languages', {
      value: ['fr-FR', 'ja-JP'],
      configurable: true,
    });
    Object.defineProperty(navigator, 'language', {
      value: 'fr-FR',
      configurable: true,
    });
    expect(detectBrowserLocale()).toBe('ja');

    Object.defineProperty(navigator, 'languages', {
      value: ['de-DE', 'es-ES'],
      configurable: true,
    });
    Object.defineProperty(navigator, 'language', {
      value: 'de-DE',
      configurable: true,
    });
    expect(detectBrowserLocale()).toBe('en');
  });

  it('persists locale preference in localStorage and mirrors to localStorage when chrome.storage.local is active', async () => {
    await saveLocale('ko');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('ko');
    expect(await loadSavedLocale()).toBe('ko');

    const memory: Record<string, unknown> = {};
    const setMock = vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(memory, items);
    });
    vi.stubGlobal('chrome', {
      storage: {
        local: {
          get: vi.fn(async (key: string) => ({ [key]: memory[key] })),
          set: setMock,
        },
      },
    });

    window.localStorage.clear();
    await saveLocale('ja');

    expect(setMock).toHaveBeenCalledWith({ [LOCALE_STORAGE_KEY]: 'ja' });
    expect(await loadSavedLocale()).toBe('ja');
    // Verify mirror write eliminates first-frame flash in extension pages
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('ja');
    expect(readSyncLocalStorageLocale()).toBe('ja');
  });
});

describe('Chrome MV3 manifest and _locales consistency', () => {
  const repoRoot = path.resolve(__dirname, '../../..');
  const manifestPath = path.join(repoRoot, 'public/manifest.json');
  const chromeLocales = ['en', 'zh_CN', 'ru', 'ja', 'ko'] as const;

  it('references __MSG_*__ placeholders in manifest.json and defines all keys in all 5 _locales catalogs', () => {
    const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(manifestRaw) as {
      manifest_version: number;
      default_locale?: string;
      name: string;
      description: string;
      permissions: string[];
      host_permissions?: string[];
      action: { default_title: string };
    };

    expect(manifest.manifest_version).toBe(3);
    expect(manifest.default_locale).toBe('en');
    expect(manifest.permissions).toEqual(['storage', 'scripting']);
    expect(manifest.permissions).not.toContain('tabs');
    expect(manifest.host_permissions).toEqual([
      'https://blog.ameba.jp/*',
      'https://www.ameba.jp/*',
    ]);

    const msgTokens = [...manifestRaw.matchAll(/__MSG_([a-zA-Z0-9_]+)__/g)].map((m) => m[1]);
    expect(msgTokens).toContain('extName');
    expect(msgTokens).toContain('extDescription');
    expect(msgTokens).toContain('actionTitle');

    for (const chromeLocale of chromeLocales) {
      const catalogPath = path.join(repoRoot, 'public/_locales', chromeLocale, 'messages.json');
      expect(fs.existsSync(catalogPath), `Missing ${catalogPath}`).toBe(true);
      const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as Record<
        string,
        { message?: string }
      >;

      for (const token of msgTokens) {
        expect(
          catalog[token]?.message?.trim().length,
          `Missing or empty "${token}" in _locales/${chromeLocale}/messages.json`,
        ).toBeGreaterThan(0);
      }
      expect(catalog.extDescription?.message).toContain('Ameba');
      expect((catalog.extDescription?.message ?? '').length).toBeLessThanOrEqual(132);
    }
  });
});
