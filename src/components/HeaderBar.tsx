import { CheckCircle2, Eraser, Send, Sparkles } from 'lucide-react';
import { PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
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
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-5">
        {/* Left: Brand Identity */}
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark />
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-semibold tracking-tight text-slate-900">
              Auto Article
            </span>
            <span className="hidden text-xs text-slate-400 sm:inline">/</span>
            <span className="hidden text-xs font-medium text-slate-600 sm:inline">
              SEO 多平台发布台
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              UI 原型
            </span>
          </div>
        </div>

        {/* Center: Quick Platform Status Pills */}
        <nav
          aria-label="平台快速切换"
          className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-[#F7F8FA] p-1 lg:flex"
        >
          {PLATFORM_ORDER.map((id) => {
            const config = PLATFORM_CONFIGS[id];
            const status = getPlatformReadiness(articles[id]);
            const label = getHeaderStatusLabel(status);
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/90'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
                <span>{config.name}</span>
                <span
                  className={`text-[11px] ${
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

        {/* Right: Actions & Primary CTA */}
        <div className="flex items-center gap-2">
          <div
            aria-live="polite"
            className="hidden items-center gap-1.5 pr-1 text-[11px] text-slate-400 xl:flex"
          >
            {saveStatus === 'saving' ? (
              <span>正在保存草稿...</span>
            ) : saveStatus === 'saved' ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <span>草稿已自动保存</span>
              </>
            ) : (
              <span>本地草稿自动保存</span>
            )}
          </div>

          <button
            type="button"
            onClick={onFillSamples}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-slate-500" />
            <span>填入示例</span>
          </button>

          <button
            type="button"
            onClick={onRequestClearAll}
            disabled={!hasAnyContent}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">清空全部</span>
          </button>

          <button
            type="button"
            onClick={onOpenPublishModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-slate-800 active:bg-slate-950"
          >
            <Send className="h-3.5 w-3.5" />
            <span>一键发布 ({readyCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
