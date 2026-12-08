import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { formatPublishModeLabel, PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
import type { TranslationKey } from '../i18n';
import { useI18n } from '../i18n/context';
import { getTextMetrics } from '../lib/markdown';
import {
  getPlatformIssues,
  getPlatformReadiness,
  getReadinessLabel,
} from '../lib/validation';
import type {
  PlatformArticleMap,
  PlatformId,
  PublishStepState,
} from '../types/article';
import { PlatformIcon } from './PlatformBadge';

interface PublishModalProps {
  open: boolean;
  articles: PlatformArticleMap;
  stepDelayMs?: number;
  onClose: () => void;
  onJumpToPlatform: (platform: PlatformId) => void;
}

type SimulationPhase = 'idle' | 'running' | 'done';

const STEP_LABEL_KEYS: Record<PublishStepState, TranslationKey> = {
  idle: 'publishModal.step.idle',
  queued: 'publishModal.step.queued',
  validating: 'publishModal.step.validating',
  filling: 'publishModal.step.filling',
  completed: 'publishModal.step.completed',
  skipped: 'publishModal.step.skipped',
};

function getInitialStepMap(articles: PlatformArticleMap): Record<PlatformId, PublishStepState> {
  return {
    devto: getPlatformReadiness(articles.devto) === 'ready' ? 'idle' : 'skipped',
    medium: getPlatformReadiness(articles.medium) === 'ready' ? 'idle' : 'skipped',
    substack: getPlatformReadiness(articles.substack) === 'ready' ? 'idle' : 'skipped',
  };
}

export function PublishModal({
  open,
  articles,
  stepDelayMs = 420,
  onClose,
  onJumpToPlatform,
}: PublishModalProps) {
  const { locale, t } = useI18n();
  const [phase, setPhase] = useState<SimulationPhase>('idle');
  const [steps, setSteps] = useState<Record<PlatformId, PublishStepState>>(() =>
    getInitialStepMap(articles),
  );
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!open) {
      clearTimers();
      setPhase('idle');
      setSteps(getInitialStepMap(articles));
    }
    return clearTimers;
  }, [open, articles, clearTimers]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const readyPlatforms = PLATFORM_ORDER.filter(
    (id) => getPlatformReadiness(articles[id]) === 'ready',
  );

  const completedCount = readyPlatforms.filter((id) => steps[id] === 'completed').length;

  const startSimulation = () => {
    if (readyPlatforms.length === 0 || phase === 'running') return;
    clearTimers();
    setPhase('running');

    const initial: Record<PlatformId, PublishStepState> = {
      devto: readyPlatforms.includes('devto') ? 'queued' : 'skipped',
      medium: readyPlatforms.includes('medium') ? 'queued' : 'skipped',
      substack: readyPlatforms.includes('substack') ? 'queued' : 'skipped',
    };
    setSteps(initial);

    let elapsed = 0;
    const queue = [...readyPlatforms];

    queue.forEach((platformId) => {
      const tValidate = window.setTimeout(() => {
        setSteps((prev) => ({ ...prev, [platformId]: 'validating' }));
      }, elapsed + Math.round(stepDelayMs * 0.5));
      timersRef.current.push(tValidate);

      const tFill = window.setTimeout(() => {
        setSteps((prev) => ({ ...prev, [platformId]: 'filling' }));
      }, elapsed + Math.round(stepDelayMs * 1.5));
      timersRef.current.push(tFill);

      const tComplete = window.setTimeout(() => {
        setSteps((prev) => ({ ...prev, [platformId]: 'completed' }));
      }, elapsed + Math.round(stepDelayMs * 2.5));
      timersRef.current.push(tComplete);

      elapsed += Math.round(stepDelayMs * 2.7);
    });

    const tDone = window.setTimeout(() => {
      setPhase('done');
    }, elapsed + 80);
    timersRef.current.push(tDone);
  };

  const resetSimulation = () => {
    clearTimers();
    setPhase('idle');
    setSteps(getInitialStepMap(articles));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="publish-modal-title" className="text-base font-semibold text-slate-900">
              {t('publishModal.title')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {t('publishModal.subtitle', { count: readyPlatforms.length })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('publishModal.closeAria')}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-4 overflow-y-auto px-6 py-5">
          {/* Explicit UI-only notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-3 text-xs leading-relaxed text-sky-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <p>{t('publishModal.uiOnlyNotice')}</p>
          </div>

          {/* Completion Summary */}
          {phase === 'done' && (
            <div
              data-testid="publish-demo-complete"
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-900"
            >
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{t('publishModal.doneSummary', { count: completedCount })}</span>
              </div>
              <span className="shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {completedCount}/{readyPlatforms.length}
              </span>
            </div>
          )}

          {/* Platform List */}
          <div className="space-y-2.5">
            {PLATFORM_ORDER.map((id) => {
              const config = PLATFORM_CONFIGS[id];
              const article = articles[id];
              const readiness = getPlatformReadiness(article);
              const metrics = getTextMetrics(article.body);
              const warnings = getPlatformIssues(id, articles, locale).filter(
                (i) => i.severity === 'warning',
              );
              const stepState = steps[id];
              const isReady = readiness === 'ready';
              const isDisabled = readiness === 'disabled';

              const publishModeLabel = formatPublishModeLabel(article.publishMode, locale);
              const hasCanonical =
                (id === 'devto' && articles.devto.canonicalUrl.trim().length > 0) ||
                (id === 'medium' && articles.medium.canonicalUrl.trim().length > 0);

              return (
                <div
                  key={id}
                  data-testid={`publish-row-${id}`}
                  className={`rounded-xl border p-4 transition-colors ${
                    isDisabled
                      ? 'border-slate-200/70 bg-slate-50/70 opacity-65'
                      : isReady
                        ? stepState === 'completed'
                          ? 'border-emerald-200 bg-emerald-50/30'
                          : stepState === 'validating' || stepState === 'filling'
                            ? 'border-slate-400 bg-slate-50/60'
                            : 'border-slate-200 bg-white'
                        : 'border-amber-200/80 bg-amber-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <PlatformIcon platform={id} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {config.name}
                          </span>
                          {isDisabled ? (
                            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                              {t('publishModal.disabledSkipped')}
                            </span>
                          ) : isReady ? (
                            <>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                {publishModeLabel}
                              </span>
                              <span className="text-[11px] tabular-nums text-slate-500">
                                {t('publishModal.wordsCount', { count: metrics.words })}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {t('publishModal.tagsCount', { count: article.tags.length })}
                              </span>
                              {hasCanonical && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                  {t('publishModal.canonicalSetBadge')}
                                </span>
                              )}
                              {id === 'substack' && (
                                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-orange-700">
                                  {articles.substack.sendEmail
                                    ? t('publishModal.emailIncludedBadge')
                                    : t('publishModal.webOnlyBadge')}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              {getReadinessLabel(readiness, locale)}
                            </span>
                          )}
                        </div>

                        {!isDisabled && (
                          <p
                            className={`mt-1 line-clamp-1 text-xs ${
                              article.title.trim() ? 'text-slate-700' : 'text-slate-400 italic'
                            }`}
                          >
                            {article.title.trim() || t('sidebar.untitled')}
                          </p>
                        )}

                        {warnings.length > 0 && isReady && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {warnings.map((w) => (
                              <span
                                key={w.code}
                                className="inline-flex items-center gap-1 text-[11px] text-amber-700"
                              >
                                <AlertTriangle className="h-3 w-3 shrink-0" />
                                <span>{w.message}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right action / step status */}
                    <div className="shrink-0">
                      {!isDisabled && !isReady && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onJumpToPlatform(id);
                          }}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-50"
                        >
                          <span>{t('publishModal.fixNow')}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}

                      {isReady && phase !== 'idle' && (
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium shadow-2xs ring-1 ring-slate-200/80">
                          {stepState === 'queued' && (
                            <>
                              <Clock className="h-3.5 w-3.5 text-slate-400" />
                              <span className="text-slate-500">{t(STEP_LABEL_KEYS[stepState])}</span>
                            </>
                          )}
                          {(stepState === 'validating' || stepState === 'filling') && (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-700" />
                              <span className="text-slate-800">{t(STEP_LABEL_KEYS[stepState])}</span>
                            </>
                          )}
                          {stepState === 'completed' && (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">
                                {t(STEP_LABEL_KEYS[stepState])}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mini progress steps while running or done */}
                  {isReady && phase !== 'idle' && (
                    <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-2.5">
                      {(
                        [
                          { key: 'validating', label: t('publishModal.progressStep1') },
                          { key: 'filling', label: t('publishModal.progressStep2') },
                          { key: 'completed', label: t('publishModal.progressStep3') },
                        ] as const
                      ).map((step, index) => {
                        const order =
                          stepState === 'queued'
                            ? -1
                            : stepState === 'validating'
                              ? 0
                              : stepState === 'filling'
                                ? 1
                                : 2;
                        const isDoneStep = order > index || (order === 2 && index === 2);
                        const isCurrentStep = order === index && order < 2;

                        return (
                          <div
                            key={step.key}
                            className={`rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors ${
                              isDoneStep
                                ? 'bg-emerald-100/70 text-emerald-800'
                                : isCurrentStep
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {step.label}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#FAFBFD] px-6 py-3.5">
          <div className="text-xs text-slate-500">
            {readyPlatforms.length === 0
              ? t('publishModal.footerNoReady')
              : phase === 'running'
                ? t('publishModal.footerRunning', {
                    completed: completedCount,
                    total: readyPlatforms.length,
                  })
                : phase === 'done'
                  ? t('publishModal.footerDone')
                  : t('publishModal.footerReady', { count: readyPlatforms.length })}
          </div>

          <div className="flex items-center gap-2">
            {phase === 'done' && (
              <button
                type="button"
                onClick={resetSimulation}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('publishModal.resetDemo')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              {t('publishModal.close')}
            </button>

            {phase !== 'done' && (
              <button
                type="button"
                disabled={readyPlatforms.length === 0 || phase === 'running'}
                onClick={startSimulation}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {phase === 'running' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{t('publishModal.runningCta')}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>{t('publishModal.startSimulation')}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
