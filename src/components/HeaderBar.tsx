import { CheckCircle2, ChevronDown, Eraser, Globe, Send, Sparkles } from 'lucide-react';
import { PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
import { LOCALE_META, SUPPORTED_LOCALES, type Locale } from '../i18n';
import { useI18n } from '../i18n/context';
import { getHeaderStatusLabel, getPlatformReadiness } from '../lib/validation';
import type { PlatformArticleMap, PlatformId } from '../types/article';
import { BrandMark } from './PlatformBadge';

interface HeaderBarProps {
  activePlatform: PlatformId;
  articles: PlatformArticleMap;
  readyCount: number;
  saveStatus: 'idle' | 'saving' | 'saved';
  hasAnyContent: boolean;
  onSelectPlatform: (platform: PlatformId) => void;
  onFillSamples: () => void;
  onRequestClearAll: () => void;
  onOpenPublishModal: () => void;
}

export function HeaderBar({
  activePlatform,
  articles,
  readyCount,
  saveStatus,
  hasAnyContent,
  onSelectPlatform,
  onFillSamples,
  onRequestClearAll,
  onOpenPublishModal,
}: HeaderBarProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-5">
        {/* Left: Brand Identity */}
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <BrandMark />
          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap text-[15px] font-semibold tracking-tight text-slate-900">
              Auto Article
            </span>
            <span className="hidden text-xs text-slate-400 min-[1560px]:inline">/</span>
            <span className="hidden whitespace-nowrap text-xs font-medium text-slate-600 min-[1560px]:inline">
              {t('app.subtitle')}
            </span>
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              {t('app.prototypeBadge')}
            </span>
          </div>
        </div>

        {/* Center: Quick Platform Status Pills */}
        <nav
          aria-label={t('header.platformNavAria')}
          className="hidden shrink-0 items-center gap-0.5 rounded-full border border-slate-200/80 bg-[#F7F8FA] p-1 lg:flex xl:gap-1"
        >
          {PLATFORM_ORDER.map((id) => {
            const config = PLATFORM_CONFIGS[id];
            const status = getPlatformReadiness(articles[id]);
            const label = getHeaderStatusLabel(status, locale);
            const isActive = activePlatform === id;

            const dotClass =
              status === 'ready'
                ? 'bg-emerald-500'
                : status === 'disabled'
                  ? 'bg-slate-300'
                  : 'bg-amber-400';

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectPlatform(id)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium transition-all min-[1400px]:gap-1.5 min-[1400px]:px-2.5 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/90'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
                <span>{config.name}</span>
                <span
                  className={`hidden text-[11px] min-[1360px]:inline ${
                    status === 'ready'
                      ? 'text-emerald-700'
                      : status === 'disabled'
                        ? 'text-slate-400'
                        : 'text-amber-700'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right: Language Switcher, Actions & Primary CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            aria-live="polite"
            className="hidden items-center gap-1.5 pr-1 whitespace-nowrap text-[11px] text-slate-400 min-[1560px]:flex"
          >
            {saveStatus === 'saving' ? (
              <span>{t('header.savingDraft')}</span>
            ) : saveStatus === 'saved' ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{t('header.draftSaved')}</span>
              </>
            ) : (
              <span>{t('header.autoSaveReady')}</span>
            )}
          </div>

          {/* Language Switcher */}
          <div className="relative inline-flex shrink-0 items-center">
            <Globe
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500"
            />
            <select
              id="language-switcher"
              data-testid="language-switcher"
              aria-label={t('header.languageSwitcherAria')}
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="h-[30px] cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1 pr-7 pl-7 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus:border-slate-400 focus:outline-none"
            >
              {SUPPORTED_LOCALES.map((code) => (
                <option key={code} value={code}>
                  {LOCALE_META[code].nativeLabel}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={onFillSamples}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>{t('header.loadSamples')}</span>
          </button>

          <button
            type="button"
            onClick={onRequestClearAll}
            disabled={!hasAnyContent}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Eraser className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t('header.clearAll')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPublishModal}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-slate-800 active:bg-slate-950"
          >
            <Send className="h-3.5 w-3.5 shrink-0" />
            <span>{t('header.publishAll', { count: readyCount })}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
