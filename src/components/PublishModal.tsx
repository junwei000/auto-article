import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  RotateCcw,
  Send,
  X,
  Zap,
} from 'lucide-react';
import { formatPublishModeLabel, PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
import type { TranslationKey } from '../i18n';
import { useI18n } from '../i18n/context';
import { markdownToAmebaHtml } from '../lib/ameba-html';
import { getTextMetrics } from '../lib/markdown';
import {
  getPlatformIssues,
  getPlatformReadiness,
  getReadinessLabel,
} from '../lib/validation';
import {
  AMEBA_PUBLISH_MESSAGE_TYPE,
  type AmebaPublishErrorCode,
  type AmebaPublishPayload,
  type AmebaPublishResult,
  type PlatformArticleMap,
  type PlatformId,
  type PublishStepState,
} from '../types/article';
import { PlatformIcon } from './PlatformBadge';

interface PublishModalProps {
  open: boolean;
  articles: PlatformArticleMap;
  stepDelayMs?: number;
  onClose: () => void;
  onJumpToPlatform: (platform: PlatformId) => void;
}

type ExecutionPhase = 'idle' | 'running' | 'done';

const STEP_LABEL_KEYS: Record<PublishStepState, TranslationKey> = {
  idle: 'publishModal.step.idle',
  queued: 'publishModal.step.queued',
  validating: 'publishModal.step.validating',
  filling: 'publishModal.step.filling',
  completed: 'publishModal.step.completed',
  failed: 'publishModal.step.failed',
  skipped: 'publishModal.step.skipped',
};

const AMEBA_ERROR_KEYS: Record<AmebaPublishErrorCode, TranslationKey> = {
  NOT_LOGGED_IN: 'publishModal.amebaError.NOT_LOGGED_IN',
  CAPTCHA_DETECTED: 'publishModal.amebaError.CAPTCHA_DETECTED',
  CAPTCHA_REQUIRED: 'publishModal.amebaError.CAPTCHA_DETECTED',
  EDITOR_TIMEOUT: 'publishModal.amebaError.EDITOR_TIMEOUT',
  BODY_FILL_FAILED: 'publishModal.amebaError.BODY_FILL_FAILED',
  SUBMIT_BUTTON_NOT_FOUND: 'publishModal.amebaError.SUBMIT_BUTTON_NOT_FOUND',
  TAB_LOAD_TIMEOUT: 'publishModal.amebaError.TAB_LOAD_TIMEOUT',
  SCRIPT_INJECTION_FAILED: 'publishModal.amebaError.SCRIPT_INJECTION_FAILED',
  UNEXPECTED_ERROR: 'publishModal.amebaError.UNEXPECTED_ERROR',
};

function isChromeExtensionRuntime(): boolean {
  return (
    typeof chrome !== 'undefined' &&
    typeof chrome.runtime !== 'undefined' &&
    typeof chrome.runtime.id === 'string' &&
    chrome.runtime.id.length > 0 &&
    typeof chrome.runtime.sendMessage === 'function'
  );
}

function getInitialStepMap(articles: PlatformArticleMap): Record<PlatformId, PublishStepState> {
  return {
    devto: getPlatformReadiness(articles.devto) === 'ready' ? 'idle' : 'skipped',
    medium: getPlatformReadiness(articles.medium) === 'ready' ? 'idle' : 'skipped',
    substack: getPlatformReadiness(articles.substack) === 'ready' ? 'idle' : 'skipped',
    ameba: getPlatformReadiness(articles.ameba) === 'ready' ? 'idle' : 'skipped',
  };
}

function waitMs(ms: number, timersRef: { current: number[] }): Promise<void> {
  return new Promise<void>((resolve) => {
    const id = window.setTimeout(() => {
      resolve();
    }, ms);
    timersRef.current.push(id);
  });
}

async function sendAmebaPublishMessage(payload: AmebaPublishPayload): Promise<AmebaPublishResult> {
  try {
    const response = (await chrome.runtime.sendMessage({
      type: AMEBA_PUBLISH_MESSAGE_TYPE,
      payload,
    })) as AmebaPublishResult | undefined;

    if (!response || typeof response.ok !== 'boolean') {
      return {
        ok: false,
        code: 'UNEXPECTED_ERROR',
        message: 'No response received from extension background service worker.',
        warnings: [],
        steps: [{ step: 'runtime_message', status: 'failed' }],
      };
    }
    return response;
  } catch (err) {
    return {
      ok: false,
      code: 'UNEXPECTED_ERROR',
      message: err instanceof Error ? err.message : String(err),
      warnings: [],
      steps: [{ step: 'runtime_message', status: 'failed' }],
    };
  }
}

export function PublishModal({
  open,
  articles,
  stepDelayMs = 420,
  onClose,
  onJumpToPlatform,
}: PublishModalProps) {
  const { locale, t } = useI18n();
  const [phase, setPhase] = useState<ExecutionPhase>('idle');
  const [steps, setSteps] = useState<Record<PlatformId, PublishStepState>>(() =>
    getInitialStepMap(articles),
  );
  const [amebaResult, setAmebaResult] = useState<AmebaPublishResult | null>(null);
  const timersRef = useRef<number[]>([]);
  const runIdRef = useRef(0);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!open) {
      runIdRef.current += 1;
      clearTimers();
      setPhase('idle');
      setSteps(getInitialStepMap(articles));
      setAmebaResult(null);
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

  const amebaRunsReal = isChromeExtensionRuntime();
  const readyPlatforms = PLATFORM_ORDER.filter(
    (id) => getPlatformReadiness(articles[id]) === 'ready',
  );
  const hasRealExecutionInQueue = amebaRunsReal && readyPlatforms.includes('ameba');

  const completedCount = readyPlatforms.filter((id) => steps[id] === 'completed').length;
  const failedCount = readyPlatforms.filter((id) => steps[id] === 'failed').length;
  const settledCount = completedCount + failedCount;

  const focusAmebaTab = (tabId: number) => {
    if (typeof chrome !== 'undefined' && typeof chrome.tabs?.update === 'function') {
      void chrome.tabs.update(tabId, { active: true }).catch(() => {
        // Ignore if tab was closed by user
      });
    }
  };

  const startQueue = async () => {
    if (readyPlatforms.length === 0 || phase === 'running') return;
    clearTimers();
    const currentRunId = runIdRef.current + 1;
    runIdRef.current = currentRunId;

    setPhase('running');
    setAmebaResult(null);

    const initial: Record<PlatformId, PublishStepState> = {
      devto: readyPlatforms.includes('devto') ? 'queued' : 'skipped',
      medium: readyPlatforms.includes('medium') ? 'queued' : 'skipped',
      substack: readyPlatforms.includes('substack') ? 'queued' : 'skipped',
      ameba: readyPlatforms.includes('ameba') ? 'queued' : 'skipped',
    };
    setSteps(initial);

    const queue = [...readyPlatforms];

    for (const platformId of queue) {
      if (runIdRef.current !== currentRunId) return;

      if (platformId === 'ameba' && amebaRunsReal) {
        setSteps((prev) => ({ ...prev, ameba: 'validating' }));
        const bodyHtml = markdownToAmebaHtml(articles.ameba.body);

        if (runIdRef.current !== currentRunId) return;
        setSteps((prev) => ({ ...prev, ameba: 'filling' }));

        const result = await sendAmebaPublishMessage({
          title: articles.ameba.title,
          bodyHtml,
          seoTitle: articles.ameba.seoTitle,
          tags: articles.ameba.tags,
          publishMode: articles.ameba.publishMode,
        });

        if (runIdRef.current !== currentRunId) return;
        setAmebaResult(result);
        setSteps((prev) => ({ ...prev, ameba: result.ok ? 'completed' : 'failed' }));
        continue;
      }

      // UI simulation for Dev.to / Medium / Substack (and Ameba outside Chrome extension)
      await waitMs(Math.round(stepDelayMs * 0.5), timersRef);
      if (runIdRef.current !== currentRunId) return;
      setSteps((prev) => ({ ...prev, [platformId]: 'validating' }));

      await waitMs(stepDelayMs, timersRef);
      if (runIdRef.current !== currentRunId) return;
      setSteps((prev) => ({ ...prev, [platformId]: 'filling' }));

      await waitMs(stepDelayMs, timersRef);
      if (runIdRef.current !== currentRunId) return;
      setSteps((prev) => ({ ...prev, [platformId]: 'completed' }));

      await waitMs(Math.round(stepDelayMs * 0.2), timersRef);
    }

    if (runIdRef.current !== currentRunId) return;
    setPhase('done');
  };

  const resetQueue = () => {
    runIdRef.current += 1;
    clearTimers();
    setPhase('idle');
    setSteps(getInitialStepMap(articles));
    setAmebaResult(null);
  };

  const getStepLabel = (id: PlatformId, stepState: PublishStepState): string => {
    if (id === 'ameba' && amebaRunsReal) {
      if (stepState === 'validating') return t('publishModal.amebaStep.validating');
      if (stepState === 'filling') return t('publishModal.amebaStep.filling');
      if (stepState === 'completed') {
        if (amebaResult?.action === 'filled') return t('publishModal.amebaStep.filled');
        if (amebaResult?.action === 'published') return t('publishModal.amebaStep.published');
        return t('publishModal.amebaStep.draft_saved');
      }
    }
    return t(STEP_LABEL_KEYS[stepState]);
  };

  const getAmebaErrorText = (result: AmebaPublishResult): string => {
    if (result.code && AMEBA_ERROR_KEYS[result.code]) {
      return t(AMEBA_ERROR_KEYS[result.code]);
    }
    return result.message || t('publishModal.amebaError.UNEXPECTED_ERROR');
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
      <div className="flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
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
          {/* Runtime Mode Notice */}
          {amebaRunsReal ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-3 text-xs leading-relaxed text-emerald-950">
              <Zap className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p>{t('publishModal.hybridNotice')}</p>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-3 text-xs leading-relaxed text-sky-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <p>{t('publishModal.uiOnlyNotice')}</p>
            </div>
          )}

          {/* Completion Summary */}
          {phase === 'done' && (
            <div
              data-testid="publish-demo-complete"
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                failedCount > 0
                  ? 'border-amber-200 bg-amber-50/80 text-amber-950'
                  : 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
              }`}
            >
              <div className="flex items-center gap-2 font-medium">
                {failedCount > 0 ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
                <span>
                  {failedCount > 0
                    ? t('publishModal.doneSummaryWithErrors', {
                        succeeded: completedCount,
                        total: readyPlatforms.length,
                        failed: failedCount,
                      })
                    : hasRealExecutionInQueue
                      ? t('publishModal.doneSummaryReal', {
                          succeeded: completedCount,
                          total: readyPlatforms.length,
                        })
                      : t('publishModal.doneSummary', { count: completedCount })}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold ${
                  failedCount > 0 ? 'text-amber-800' : 'text-emerald-700'
                }`}
              >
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
              const isRealRow = id === 'ameba' && amebaRunsReal;

              const publishModeLabel = formatPublishModeLabel(article.publishMode, locale);
              const hasCanonical =
                (id === 'devto' && articles.devto.canonicalUrl.trim().length > 0) ||
                (id === 'medium' && articles.medium.canonicalUrl.trim().length > 0);
              const hasAmebaSeoTitle =
                id === 'ameba' && articles.ameba.seoTitle.trim().length > 0;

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
                          : stepState === 'failed'
                            ? 'border-rose-200 bg-rose-50/40'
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
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-slate-900">
                            {config.name}
                          </span>

                          {/* Real Execution vs UI Demo Badge */}
                          {id === 'ameba' ? (
                            amebaRunsReal ? (
                              <span
                                data-testid="ameba-real-badge"
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-100/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200"
                              >
                                <Zap className="h-2.5 w-2.5" />
                                {t('publishModal.realExecutionBadge')}
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200/80">
                                {t('publishModal.amebaDevFallbackBadge')}
                              </span>
                            )
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                              {t('publishModal.uiDemoBadge')}
                            </span>
                          )}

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
                              {hasAmebaSeoTitle && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                  {t('publishModal.amebaSeoTitleBadge')}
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
                              <span className="text-slate-500">
                                {getStepLabel(id, stepState)}
                              </span>
                            </>
                          )}
                          {(stepState === 'validating' || stepState === 'filling') && (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-700" />
                              <span className="text-slate-800">
                                {getStepLabel(id, stepState)}
                              </span>
                            </>
                          )}
                          {stepState === 'completed' && (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">
                                {getStepLabel(id, stepState)}
                              </span>
                            </>
                          )}
                          {stepState === 'failed' && (
                            <>
                              <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                              <span className="text-rose-700">
                                {getStepLabel(id, stepState)}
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
                      {(isRealRow
                        ? ([
                            { key: 'validating', label: t('publishModal.amebaProgressStep1') },
                            { key: 'filling', label: t('publishModal.amebaProgressStep2') },
                            { key: 'completed', label: t('publishModal.amebaProgressStep3') },
                          ] as const)
                        : ([
                            { key: 'validating', label: t('publishModal.progressStep1') },
                            { key: 'filling', label: t('publishModal.progressStep2') },
                            { key: 'completed', label: t('publishModal.progressStep3') },
                          ] as const)
                      ).map((step, index) => {
                        const order =
                          stepState === 'queued'
                            ? -1
                            : stepState === 'validating'
                              ? 0
                              : stepState === 'filling'
                                ? 1
                                : stepState === 'failed'
                                  ? 1
                                  : 2;
                        const isFailedStep = stepState === 'failed' && index === 1;
                        const isDoneStep =
                          stepState === 'failed'
                            ? index === 0
                            : order > index || (order === 2 && index === 2);
                        const isCurrentStep =
                          stepState !== 'failed' && order === index && order < 2;

                        return (
                          <div
                            key={step.key}
                            className={`rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors ${
                              isFailedStep
                                ? 'bg-rose-100 text-rose-800'
                                : isDoneStep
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

                  {/* Real Ameba Execution Outcome / Warnings / Focus Tab */}
                  {id === 'ameba' && isRealRow && amebaResult && (
                    <div
                      data-testid="ameba-execution-result"
                      className="mt-3 space-y-2 border-t border-slate-100 pt-2.5 text-xs"
                    >
                      {amebaResult.ok && amebaResult.filled && (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-emerald-800">
                          <span>
                            {t('publishModal.amebaFilledDetail', {
                              method:
                                amebaResult.filled.bodyMethod === 'html_mode'
                                  ? t('publishModal.amebaMethodHtml')
                                  : t('publishModal.amebaMethodIframe'),
                              tags: amebaResult.filled.tagsAdded,
                              requested: amebaResult.filled.tagsRequested,
                            })}
                          </span>
                          {typeof amebaResult.tabId === 'number' && (
                            <button
                              type="button"
                              onClick={() => focusAmebaTab(amebaResult.tabId!)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-800 transition-colors hover:bg-emerald-50"
                            >
                              <span>{t('publishModal.focusAmebaTab')}</span>
                              <ExternalLink className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}

                      {!amebaResult.ok && (
                        <div className="flex flex-wrap items-start justify-between gap-2 rounded-lg bg-rose-100/70 px-3 py-2 text-rose-800">
                          <div className="flex min-w-0 items-start gap-1.5">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span className="leading-snug">{getAmebaErrorText(amebaResult)}</span>
                          </div>
                          {typeof amebaResult.tabId === 'number' && (
                            <button
                              type="button"
                              onClick={() => focusAmebaTab(amebaResult.tabId!)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-medium text-rose-800 transition-colors hover:bg-rose-50"
                            >
                              <span>{t('publishModal.focusAmebaTab')}</span>
                              <ExternalLink className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}

                      {amebaResult.warnings.length > 0 && (
                        <ul className="space-y-1">
                          {amebaResult.warnings.map((warning, idx) => (
                            <li
                              key={`${idx}-${warning}`}
                              className="flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800"
                            >
                              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                              <span>{warning}</span>
                            </li>
                          ))}
                        </ul>
                      )}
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
                ? t(
                    hasRealExecutionInQueue
                      ? 'publishModal.footerRunningHybrid'
                      : 'publishModal.footerRunning',
                    {
                      completed: settledCount,
                      total: readyPlatforms.length,
                    },
                  )
                : phase === 'done'
                  ? t(
                      hasRealExecutionInQueue
                        ? 'publishModal.footerDoneHybrid'
                        : 'publishModal.footerDone',
                    )
                  : t(
                      hasRealExecutionInQueue
                        ? 'publishModal.footerReadyHybrid'
                        : 'publishModal.footerReady',
                      { count: readyPlatforms.length },
                    )}
          </div>

          <div className="flex items-center gap-2">
            {phase === 'done' && (
              <button
                type="button"
                onClick={resetQueue}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {hasRealExecutionInQueue
                    ? t('publishModal.resetQueue')
                    : t('publishModal.resetDemo')}
                </span>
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
                onClick={() => void startQueue()}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {phase === 'running' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>
                      {hasRealExecutionInQueue
                        ? t('publishModal.runningRealCta')
                        : t('publishModal.runningCta')}
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {hasRealExecutionInQueue
                        ? t('publishModal.startRealAndDemo')
                        : t('publishModal.startSimulation')}
                    </span>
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
