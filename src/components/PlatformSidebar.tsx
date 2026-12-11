import { AlertCircle, AlertTriangle, CheckCircle2, ExternalLink } from 'lucide-react';
import { PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
import { useI18n } from '../i18n/context';
import { getTextMetrics } from '../lib/markdown';
import {
  getPlatformReadiness,
  getReadinessLabel,
  type PreflightSummary,
} from '../lib/validation';
import type { PlatformArticleMap, PlatformId, ReadinessStatus } from '../types/article';
import { PlatformIcon } from './PlatformBadge';

interface PlatformSidebarProps {
  activePlatform: PlatformId;
  articles: PlatformArticleMap;
  preflight: PreflightSummary;
  onSelectPlatform: (platform: PlatformId) => void;
  onTogglePlatform: (platform: PlatformId, enabled: boolean) => void;
}

function getBadgeStyle(status: ReadinessStatus): string {
  switch (status) {
    case 'ready':
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80';
    case 'disabled':
      return 'bg-slate-100 text-slate-500 ring-1 ring-slate-200/70';
    case 'missing_title':
    case 'missing_body':
      return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80';
    case 'empty':
      return 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80';
  }
}

export function PlatformSidebar({
  activePlatform,
  articles,
  preflight,
  onSelectPlatform,
  onTogglePlatform,
}: PlatformSidebarProps) {
  const { locale, t } = useI18n();

  return (
    <aside
      aria-label={t('sidebar.ariaLabel')}
      className="flex w-full shrink-0 flex-col justify-between gap-3.5 border-b border-[#E5E7EB] bg-[#F7F8FA] p-3.5 lg:w-[272px] lg:overflow-y-auto lg:border-r lg:border-b-0"
    >
      {/* Top: Platform Cards */}
      <div>
        <div className="mb-2 flex items-center justify-between px-0.5">
          <h2 className="text-xs font-semibold tracking-wide text-slate-500">
            {t('sidebar.platformsHeading', { count: PLATFORM_ORDER.length })}
          </h2>
          <span className="text-[11px] text-slate-400">{t('sidebar.independentHint')}</span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {PLATFORM_ORDER.map((id) => {
            const config = PLATFORM_CONFIGS[id];
            const article = articles[id];
            const readiness = getPlatformReadiness(article);
            const metrics = getTextMetrics(article.body);
            const isActive = activePlatform === id;

            return (
              <div
                key={id}
                role="button"
                tabIndex={0}
                data-testid={`platform-card-${id}`}
                onClick={() => onSelectPlatform(id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPlatform(id);
                  }
                }}
                className={`group relative rounded-xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'border-slate-900/20 bg-white shadow-xs ring-1 ring-slate-900/8'
                    : 'border-[#E5E7EB] bg-white/70 hover:border-slate-300 hover:bg-white'
                } ${!article.enabled ? 'opacity-70' : ''}`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-3 left-0 w-[3px] rounded-r-full"
                    style={{ backgroundColor: config.accentHex }}
                  />
                )}

                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <PlatformIcon platform={id} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {config.name}
                        </span>
                        <a
                          href={config.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title={t('sidebar.openPlatformTitle', { platform: config.name })}
                          aria-label={t('sidebar.visitPlatformAria', { platform: config.name })}
                          className="rounded-xs p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="truncate text-[11px] text-slate-400">
                        {t(config.shortLabelKey)}
                      </p>
                    </div>
                  </div>

                  {/* Enable / Disable switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={article.enabled}
                    aria-label={
                      article.enabled
                        ? t('sidebar.disablePlatformAria', { platform: config.name })
                        : t('sidebar.enablePlatformAria', { platform: config.name })
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePlatform(id, !article.enabled);
                    }}
                    className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      article.enabled ? 'bg-slate-900' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                        article.enabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Title snippet */}
                <p
                  className={`mt-2.5 line-clamp-1 text-xs ${
                    article.title.trim() ? 'font-medium text-slate-700' : 'text-slate-400 italic'
                  }`}
                >
                  {article.title.trim() || t('sidebar.untitled')}
                </p>

                {/* Metrics & readiness badge */}
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] tabular-nums text-slate-400">
                    {metrics.words > 0
                      ? t('sidebar.metricsFull', {
                          words: metrics.words,
                          chars: metrics.characters,
                        })
                      : t('sidebar.metricsEmpty')}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium ${getBadgeStyle(
                      readiness,
                    )}`}
                  >
                    {getReadinessLabel(readiness, locale)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom: Pre-flight Checklist */}
      <section
        aria-label={t('sidebar.preflightHeading')}
        className="rounded-xl border border-[#E5E7EB] bg-white p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-800">{t('sidebar.preflightHeading')}</h3>
          <span className="shrink-0 text-[11px] font-medium tabular-nums text-slate-500">
            {t('sidebar.preflightRatio', {
              ready: preflight.readyCount,
              enabled: preflight.enabledCount,
            })}
          </span>
        </div>

        <p className="mt-1 text-[11px] text-slate-500">
          {t('sidebar.preflightSummary', {
            enabled: preflight.enabledCount,
            total: PLATFORM_ORDER.length,
            ready: preflight.readyCount,
          })}
        </p>

        {preflight.enabledCount === 0 ? (
          <p className="mt-2.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] text-slate-500">
            {t('sidebar.preflightNoEnabled')}
          </p>
        ) : preflight.issues.length === 0 ? (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-emerald-50/70 px-2.5 py-2 text-[11px] font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{t('sidebar.preflightAllReady')}</span>
          </div>
        ) : (
          <ul className="mt-2.5 space-y-1.5">
            {preflight.issues.map((issue) => (
              <li key={`${issue.platform}-${issue.code}`}>
                <button
                  type="button"
                  onClick={() => onSelectPlatform(issue.platform)}
                  className={`flex w-full items-start gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11px] transition-colors ${
                    issue.severity === 'error'
                      ? 'bg-rose-50/70 text-rose-700 hover:bg-rose-100/70'
                      : 'bg-amber-50/80 text-amber-800 hover:bg-amber-100/70'
                  }`}
                >
                  {issue.severity === 'error' ? (
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="leading-snug">{issue.message}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
