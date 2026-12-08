import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { I18nContext } from './context';
import {
  detectBrowserLocale,
  LOCALE_META,
  translate,
  type Locale,
  type TranslationKey,
  type TranslationParams,
} from './index';
import { loadSavedLocale, readSyncLocalStorageLocale, saveLocale } from './storage';

interface I18nProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

export function I18nProvider({ children, initialLocale }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (initialLocale) return initialLocale;
    const syncSaved = readSyncLocalStorageLocale();
    if (syncSaved) return syncSaved;
    return detectBrowserLocale();
  });

  const userChangedRef = useRef(false);

  useEffect(() => {
    if (initialLocale) return;
    let active = true;
    void loadSavedLocale().then((saved) => {
      if (!active || userChangedRef.current) return;
      if (saved) {
        setLocaleState(saved);
      }
    });
    return () => {
      active = false;
    };
  }, [initialLocale]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = LOCALE_META[locale].htmlLang;
    document.title = translate(locale, 'app.pageTitle');
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    userChangedRef.current = true;
    setLocaleState(nextLocale);
    void saveLocale(nextLocale);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(locale, key, params),
    [locale],
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
    }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
