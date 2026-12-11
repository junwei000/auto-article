import { AlertTriangle, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { formatPublishModeLabel, PLATFORM_CONFIGS } from '../data/platforms';
import { useI18n } from '../i18n/context';
import { isValidHttpUrl } from '../lib/validation';
import type {
  AmebaArticle,
  DevtoArticle,
  MediumArticle,
  PlatformArticleMap,
  PlatformId,
  SubstackArticle,
} from '../types/article';
import { TagInput } from './TagInput';

interface PlatformSettingsPanelProps {
  platform: PlatformId;
  articles: PlatformArticleMap;
  expanded: boolean;
  onToggleExpand: () => void;
  onUpdateDevto: (patch: Partial<DevtoArticle>) => void;
  onUpdateMedium: (patch: Partial<MediumArticle>) => void;
  onUpdateSubstack: (patch: Partial<SubstackArticle>) => void;
  onUpdateAmeba: (patch: Partial<AmebaArticle>) => void;
}

export function PlatformSettingsPanel({
  platform,
  articles,
  expanded,
  onToggleExpand,
  onUpdateDevto,
  onUpdateMedium,
  onUpdateSubstack,
  onUpdateAmeba,
}: PlatformSettingsPanelProps) {
  const { locale, t } = useI18n();
  const config = PLATFORM_CONFIGS[platform];
  const article = articles[platform];

  const summaryItems: string[] = [];
  let hasWarning = false;

  if (platform === 'devto') {
    const devto = articles.devto;
    summaryItems.push(formatPublishModeLabel(devto.publishMode, locale));
    summaryItems.push(t('settings.summaryTags', { count: devto.tags.length }));
    if (devto.canonicalUrl.trim()) summaryItems.push(t('settings.summaryCanonicalSet'));
    if (devto.series.trim()) {
      summaryItems.push(t('settings.summarySeries', { series: devto.series.trim() }));
    }
    if (
      devto.tags.length > 4 ||
      !isValidHttpUrl(devto.canonicalUrl) ||
      !isValidHttpUrl(devto.coverImageUrl)
    ) {
      hasWarning = true;
    }
  } else if (platform === 'medium') {
    const medium = articles.medium;
    summaryItems.push(formatPublishModeLabel(medium.publishMode, locale));
    summaryItems.push(t('settings.summaryTags', { count: medium.tags.length }));
    if (medium.subtitle.trim()) summaryItems.push(t('settings.summarySubtitleSet'));
    if (medium.canonicalUrl.trim()) summaryItems.push(t('settings.summaryCanonicalSet'));
    if (medium.tags.length > 5 || !isValidHttpUrl(medium.canonicalUrl)) {
      hasWarning = true;
    }
  } else if (platform === 'substack') {
    const substack = articles.substack;
    summaryItems.push(formatPublishModeLabel(substack.publishMode, locale));
    summaryItems.push(
      substack.audience === 'everyone'
        ? t('settings.summaryAudienceEveryone')
        : t('settings.summaryAudiencePaid'),
    );
    summaryItems.push(
      substack.sendEmail ? t('settings.summarySendEmail') : t('settings.summaryWebOnly'),
    );
    if (substack.tags.length > 0) {
      summaryItems.push(t('settings.summaryTags', { count: substack.tags.length }));
    }
  } else {
    const ameba = articles.ameba;
    summaryItems.push(formatPublishModeLabel(ameba.publishMode, locale));
    summaryItems.push(t('settings.summaryTags', { count: ameba.tags.length }));
    if (ameba.seoTitle.trim()) summaryItems.push(t('settings.summarySeoTitleSet'));
    if (ameba.tags.length > 10) {
      hasWarning = true;
    }
  }

  return (
    <section
      aria-label={t('settings.sectionAria', { platform: config.name })}
      className="border-b border-[#E5E7EB] bg-[#FAFBFD]"
    >
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left transition-colors hover:bg-slate-100/60"
      >
        <div className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="shrink-0 text-xs font-semibold text-slate-700">
            {t('settings.heading')}
          </span>
          <span className="text-slate-300">|</span>
          <span className="truncate text-xs text-slate-500">{summaryItems.join(' · ')}</span>
          {hasWarning && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200/80">
              <AlertTriangle className="h-3 w-3" />
              {t('settings.needsCheck')}
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500">
          <span>{expanded ? t('settings.collapse') : t('settings.expand')}</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-[#E5E7EB] bg-white px-5 py-4">
          {platform === 'devto' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <TagInput
                  tags={articles.devto.tags}
                  maxTags={4}
                  placeholder={t('settings.devtoTagsPlaceholder')}
                  onChange={(tags) => onUpdateDevto({ tags })}
                />
              </div>

              <div>
                <label
                  htmlFor="devto-canonical-url"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  {t('settings.canonicalUrlLabel')}
                </label>
                <input
                  id="devto-canonical-url"
                  type="url"
                  value={articles.devto.canonicalUrl}
                  onChange={(e) => onUpdateDevto({ canonicalUrl: e.target.value })}
                  placeholder={t('settings.canonicalUrlPlaceholder')}
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    !isValidHttpUrl(articles.devto.canonicalUrl)
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
                {!isValidHttpUrl(articles.devto.canonicalUrl) && (
                  <p className="mt-1 text-[11px] text-amber-700">{t('settings.invalidUrlError')}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="devto-cover-url"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  {t('settings.coverImageLabel')}
                </label>
                <input
                  id="devto-cover-url"
                  type="url"
                  value={articles.devto.coverImageUrl}
                  onChange={(e) => onUpdateDevto({ coverImageUrl: e.target.value })}
                  placeholder={t('settings.coverImagePlaceholder')}
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    !isValidHttpUrl(articles.devto.coverImageUrl)
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
                {!isValidHttpUrl(articles.devto.coverImageUrl) && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    {t('settings.invalidCoverUrlError')}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="devto-series"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  {t('settings.seriesLabel')}
                </label>
                <input
                  id="devto-series"
                  type="text"
                  value={articles.devto.series}
                  onChange={(e) => onUpdateDevto({ series: e.target.value })}
                  placeholder={t('settings.seriesPlaceholder')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                  {t('settings.publishStatusLabel')}
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5">
                  {(['draft', 'publish'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateDevto({ publishMode: mode })}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        articles.devto.publishMode === mode
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {formatPublishModeLabel(mode, locale)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {platform === 'medium' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label
                  htmlFor="medium-subtitle"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  {t('settings.mediumSubtitleLabel')}
                </label>
                <input
                  id="medium-subtitle"
                  type="text"
                  value={articles.medium.subtitle}
                  onChange={(e) => onUpdateMedium({ subtitle: e.target.value })}
                  placeholder={t('settings.mediumSubtitlePlaceholder')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <TagInput
                  tags={articles.medium.tags}
                  maxTags={5}
                  placeholder={t('settings.mediumTagsPlaceholder')}
                  onChange={(tags) => onUpdateMedium({ tags })}
                />
              </div>

              <div>
                <label
                  htmlFor="medium-canonical-url"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  {t('settings.canonicalUrlLabel')}
                </label>
                <input
                  id="medium-canonical-url"
                  type="url"
                  value={articles.medium.canonicalUrl}
                  onChange={(e) => onUpdateMedium({ canonicalUrl: e.target.value })}
                  placeholder={t('settings.canonicalUrlPlaceholder')}
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    !isValidHttpUrl(articles.medium.canonicalUrl)
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
                {!isValidHttpUrl(articles.medium.canonicalUrl) && (
                  <p className="mt-1 text-[11px] text-amber-700">{t('settings.invalidUrlError')}</p>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                  {t('settings.publishStatusLabel')}
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5">
                  {(['draft', 'publish', 'unlisted'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateMedium({ publishMode: mode })}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        articles.medium.publishMode === mode
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {formatPublishModeLabel(mode, locale)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {platform === 'substack' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label
                  htmlFor="substack-subtitle"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  {t('settings.substackSubtitleLabel')}
                </label>
                <input
                  id="substack-subtitle"
                  type="text"
                  value={articles.substack.subtitle}
                  onChange={(e) => onUpdateSubstack({ subtitle: e.target.value })}
                  placeholder={t('settings.substackSubtitlePlaceholder')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <TagInput
                  tags={articles.substack.tags}
                  maxTags={null}
                  placeholder={t('settings.substackTagsPlaceholder')}
                  onChange={(tags) => onUpdateSubstack({ tags })}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">
                    {t('settings.audienceLabel')}
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5">
                    {(
                      [
                        ['everyone', t('settings.audienceEveryone')],
                        ['paid', t('settings.audiencePaid')],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onUpdateSubstack({ audience: value })}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          articles.substack.audience === value
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">
                    {t('settings.publishStatusLabel')}
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5">
                    {(['draft', 'publish'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateSubstack({ publishMode: mode })}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          articles.substack.publishMode === mode
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {formatPublishModeLabel(mode, locale)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-end">
                <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-[#FAFBFD] px-3 py-2 text-xs text-slate-700">
                  <input
                    id="substack-send-email"
                    name="sendEmail"
                    type="checkbox"
                    checked={articles.substack.sendEmail}
                    onChange={(e) => onUpdateSubstack({ sendEmail: e.target.checked })}
                    className="h-3.5 w-3.5 rounded-xs border-slate-300 accent-[#0F172A]"
                  />
                  <span>{t('settings.sendEmailLabel')}</span>
                </label>
              </div>
            </div>
          )}

          {platform === 'ameba' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <TagInput
                  tags={articles.ameba.tags}
                  maxTags={10}
                  placeholder={t('settings.amebaTagsPlaceholder')}
                  onChange={(tags) => onUpdateAmeba({ tags })}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="ameba-seo-title"
                    className="block text-xs font-medium text-slate-600"
                  >
                    {t('settings.amebaSeoTitleLabel')}
                  </label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      articles.ameba.seoTitle.trim().length === 0
                        ? 'text-slate-400'
                        : articles.ameba.seoTitle.trim().length <= 60
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }`}
                  >
                    {t('settings.amebaSeoTitleHint', {
                      count: articles.ameba.seoTitle.trim().length,
                    })}
                  </span>
                </div>
                <input
                  id="ameba-seo-title"
                  type="text"
                  value={articles.ameba.seoTitle}
                  onChange={(e) => onUpdateAmeba({ seoTitle: e.target.value })}
                  placeholder={t('settings.amebaSeoTitlePlaceholder')}
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    articles.ameba.seoTitle.trim().length > 60
                      ? 'border-amber-300 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                  {t('settings.publishStatusLabel')}
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5">
                  {(['fill', 'draft', 'publish'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateAmeba({ publishMode: mode })}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        articles.ameba.publishMode === mode
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {formatPublishModeLabel(mode, locale)}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {articles.ameba.publishMode === 'fill'
                    ? t('settings.amebaPublishModeFillHint')
                    : articles.ameba.publishMode === 'draft'
                      ? t('settings.amebaPublishModeDraftHint')
                      : t('settings.amebaPublishModePublishHint')}
                </p>
              </div>
            </div>
          )}

          {!article.enabled && (
            <p className="mt-3 text-[11px] text-slate-400">{t('settings.disabledHint')}</p>
          )}
        </div>
      )}
    </section>
  );
}
