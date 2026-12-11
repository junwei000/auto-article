import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import {
  Code2,
  Columns2,
  Copy,
  ExternalLink,
  Eye,
  FileUp,
  PenLine,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
import { useI18n } from '../i18n/context';
import { markdownToAmebaHtml } from '../lib/ameba-html';
import {
  applyMarkdownFormat,
  extractLeadingH1,
  getTextMetrics,
  parseMarkdownFile,
  type MarkdownFormatAction,
} from '../lib/markdown';
import type {
  AmebaArticle,
  DevtoArticle,
  MediumArticle,
  PlatformArticleMap,
  PlatformId,
  SubstackArticle,
  ViewMode,
} from '../types/article';
import { MarkdownPreview } from './MarkdownPreview';
import { MarkdownToolbar } from './MarkdownToolbar';
import { PlatformIcon } from './PlatformBadge';
import { PlatformSettingsPanel } from './PlatformSettingsPanel';

interface WorkspaceEditorProps {
  activePlatform: PlatformId;
  viewMode: ViewMode;
  articles: PlatformArticleMap;
  onChangeViewMode: (mode: ViewMode) => void;
  onTogglePlatform: (platform: PlatformId, enabled: boolean) => void;
  onUpdateTitle: (platform: PlatformId, title: string) => void;
  onUpdateBody: (platform: PlatformId, body: string) => void;
  onUpdateDevto: (patch: Partial<DevtoArticle>) => void;
  onUpdateMedium: (patch: Partial<MediumArticle>) => void;
  onUpdateSubstack: (patch: Partial<SubstackArticle>) => void;
  onUpdateAmeba: (patch: Partial<AmebaArticle>) => void;
  onImportMarkdown: (
    platform: PlatformId,
    parsed: ReturnType<typeof parseMarkdownFile>,
  ) => void;
  onCopyFromPlatform: (source: PlatformId, target: PlatformId) => void;
  onClearPlatform: (platform: PlatformId) => void;
}

export function WorkspaceEditor({
  activePlatform,
  viewMode,
  articles,
  onChangeViewMode,
  onTogglePlatform,
  onUpdateTitle,
  onUpdateBody,
  onUpdateDevto,
  onUpdateMedium,
  onUpdateSubstack,
  onUpdateAmeba,
  onImportMarkdown,
  onCopyFromPlatform,
  onClearPlatform,
}: WorkspaceEditorProps) {
  const { t } = useI18n();
  const [settingsExpanded, setSettingsExpanded] = useState(false);
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyMenuRef = useRef<HTMLDivElement | null>(null);

  const config = PLATFORM_CONFIGS[activePlatform];
  const article = articles[activePlatform];
  const metrics = getTextMetrics(article.body);
  const titleLength = article.title.trim().length;
  const leadingH1 = !article.title.trim() ? extractLeadingH1(article.body) : null;

  const copyableSources = PLATFORM_ORDER.filter((id) => {
    if (id === activePlatform) return false;
    const candidate = articles[id];
    return candidate.title.trim().length > 0 || candidate.body.trim().length > 0;
  });

  useEffect(() => {
    if (!copyMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (copyMenuRef.current && !copyMenuRef.current.contains(event.target as Node)) {
        setCopyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [copyMenuOpen]);

  useEffect(() => {
    if (!importNotice) return;
    const timer = window.setTimeout(() => setImportNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [importNotice]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseMarkdownFile(text);
      onImportMarkdown(activePlatform, parsed);
      setImportNotice(t('editor.importedNotice', { filename: file.name }));
    } finally {
      event.target.value = '';
    }
  };

  const handleExtractH1 = () => {
    if (!leadingH1) return;
    onUpdateTitle(activePlatform, leadingH1.heading);
    onUpdateBody(activePlatform, leadingH1.strippedBody);
  };

  const handleCopyAmebaHtml = async () => {
    const html = markdownToAmebaHtml(articles.ameba.body);
    if (!html) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(html);
        setImportNotice(t('editor.copiedAmebaHtmlNotice'));
        return;
      }
      setImportNotice(t('editor.copyAmebaHtmlFailed'));
    } catch {
      setImportNotice(t('editor.copyAmebaHtmlFailed'));
    }
  };

  const handleFormat = (action: MarkdownFormatAction) => {
    const textarea = textareaRef.current;
    const start = textarea ? textarea.selectionStart : article.body.length;
    const end = textarea ? textarea.selectionEnd : article.body.length;
    const result = applyMarkdownFormat(article.body, start, end, action, {
      h2: t('toolbar.placeholder.h2'),
      h3: t('toolbar.placeholder.h3'),
      bold: t('toolbar.placeholder.bold'),
      italic: t('toolbar.placeholder.italic'),
      inlineCode: t('toolbar.placeholder.inlineCode'),
      linkText: t('toolbar.placeholder.linkText'),
      codeBlock: t('toolbar.placeholder.codeBlock'),
      quote: t('toolbar.placeholder.quote'),
      bulletList: t('toolbar.placeholder.bulletList'),
    });
    onUpdateBody(activePlatform, result.nextValue);

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(
          result.nextSelectionStart,
          result.nextSelectionEnd,
        );
      }
    });
  };

  const handleEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = `${article.body.slice(0, start)}  ${article.body.slice(end)}`;
      onUpdateBody(activePlatform, nextValue);
      requestAnimationFrame(() => {
        target.setSelectionRange(start + 2, start + 2);
      });
    }
  };

  const seoLengthHintColor =
    titleLength === 0
      ? 'text-slate-400'
      : titleLength >= 50 && titleLength <= 65
        ? 'text-emerald-600'
        : titleLength > 75
          ? 'text-amber-600'
          : 'text-slate-500';

  const hasPlatformContent =
    article.title.trim().length > 0 ||
    article.body.trim().length > 0 ||
    article.tags.length > 0;

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-white">
      {/* Context Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <PlatformIcon platform={activePlatform} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900">
                {config.name}
              </h1>
              <a
                href={config.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <span>{config.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <span className="hidden text-slate-200 sm:inline">|</span>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  id="platform-enabled-checkbox"
                  name="platformEnabled"
                  type="checkbox"
                  checked={article.enabled}
                  onChange={(e) => onTogglePlatform(activePlatform, e.target.checked)}
                  className="h-3.5 w-3.5 rounded-xs border-slate-300 accent-[#0F172A]"
                />
                <span>{t('editor.includeInPublish')}</span>
              </label>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">{t(config.descriptionKey)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {importNotice && (
            <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              {importNotice}
            </span>
          )}

          {/* Copy Ameba HTML (Ameba platform only) */}
          {activePlatform === 'ameba' && (
            <button
              type="button"
              disabled={article.body.trim().length === 0}
              onClick={() => void handleCopyAmebaHtml()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:border-emerald-300 hover:bg-emerald-100/70 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Code2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t('editor.copyAmebaHtml')}</span>
            </button>
          )}

          {/* Import .md */}
          <input
            ref={fileInputRef}
            id="import-markdown-file"
            name="importMarkdownFile"
            type="file"
            accept=".md,.markdown,text/markdown,text/plain"
            onChange={handleFileChange}
            className="hidden"
            aria-label={t('editor.importFileAria')}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <FileUp className="h-3.5 w-3.5 text-slate-500" />
            <span>{t('editor.importMd')}</span>
          </button>

          {/* Copy from another platform */}
          <div ref={copyMenuRef} className="relative">
            <button
              type="button"
              disabled={copyableSources.length === 0}
              onClick={() => setCopyMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={copyMenuOpen}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Copy className="h-3.5 w-3.5 text-slate-500" />
              <span>{t('editor.copyFromOther')}</span>
            </button>

            {copyMenuOpen && copyableSources.length > 0 && (
              <div
                role="menu"
                className="absolute right-0 z-20 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                <p className="px-2.5 py-1 text-[11px] font-medium text-slate-400">
                  {t('editor.copyMenuHeading', { platform: config.name })}
                </p>
                {copyableSources.map((sourceId) => {
                  const sourceConfig = PLATFORM_CONFIGS[sourceId];
                  const sourceArticle = articles[sourceId];
                  return (
                    <button
                      key={sourceId}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onCopyFromPlatform(sourceId, activePlatform);
                        setCopyMenuOpen(false);
                        setImportNotice(t('editor.copiedNotice', { platform: sourceConfig.name }));
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-slate-50"
                    >
                      <PlatformIcon platform={sourceId} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-slate-800">{sourceConfig.name}</div>
                        <div className="truncate text-[11px] text-slate-400">
                          {sourceArticle.title.trim() || t('editor.untitledDraft')}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clear current platform */}
          <button
            type="button"
            disabled={!hasPlatformContent}
            onClick={() => onClearPlatform(activePlatform)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t('editor.clearCurrent')}</span>
          </button>

          {/* View mode switch */}
          <div
            role="group"
            aria-label={t('editor.viewModeAria')}
            className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5"
          >
            {(
              [
                { mode: 'edit', label: t('editor.viewEdit'), icon: <PenLine className="h-3.5 w-3.5" /> },
                { mode: 'split', label: t('editor.viewSplit'), icon: <Columns2 className="h-3.5 w-3.5" /> },
                { mode: 'preview', label: t('editor.viewPreview'), icon: <Eye className="h-3.5 w-3.5" /> },
              ] as const
            ).map((item) => (
              <button
                key={item.mode}
                type="button"
                aria-pressed={viewMode === item.mode}
                onClick={() => onChangeViewMode(item.mode)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === item.mode
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Title Input */}
      <div className="border-b border-[#E5E7EB] bg-white px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="article-title-input"
            className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase"
          >
            {t('editor.titleLabel', { platform: config.name })}
          </label>
          <div className="flex items-center gap-2.5">
            {leadingH1 && (
              <button
                type="button"
                onClick={handleExtractH1}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <Sparkles className="h-3 w-3 text-slate-500" />
                <span>{t('editor.extractH1')}</span>
              </button>
            )}
            <span className={`text-[11px] tabular-nums ${seoLengthHintColor}`}>
              {t('editor.titleLengthHint', { count: titleLength })}
            </span>
          </div>
        </div>
        <input
          id="article-title-input"
          type="text"
          value={article.title}
          onChange={(e) => onUpdateTitle(activePlatform, e.target.value)}
          placeholder={t(config.titlePlaceholderKey)}
          className="mt-1.5 w-full bg-transparent text-xl font-bold tracking-tight text-slate-950 placeholder:font-normal placeholder:text-slate-300 focus:outline-none sm:text-[22px]"
        />
      </div>

      {/* Collapsible Platform SEO & Publishing Settings */}
      <PlatformSettingsPanel
        platform={activePlatform}
        articles={articles}
        expanded={settingsExpanded}
        onToggleExpand={() => setSettingsExpanded((prev) => !prev)}
        onUpdateDevto={onUpdateDevto}
        onUpdateMedium={onUpdateMedium}
        onUpdateSubstack={onUpdateSubstack}
        onUpdateAmeba={onUpdateAmeba}
      />

      {/* Lightweight Markdown Formatting Toolbar & Metrics */}
      <MarkdownToolbar
        metrics={metrics}
        disabled={viewMode === 'preview'}
        onFormat={handleFormat}
      />

      {/* Editor & Live Preview Split Area */}
      <div className="grid min-h-[480px] flex-1 grid-cols-1 lg:min-h-0 lg:overflow-hidden">
        <div
          className={`grid h-full min-h-[480px] lg:min-h-0 ${
            viewMode === 'split' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {viewMode !== 'preview' && (
            <div
              className={`flex h-full flex-col bg-[#FCFDFF] ${
                viewMode === 'split' ? 'border-b border-[#E5E7EB] xl:border-r xl:border-b-0' : ''
              }`}
            >
              <textarea
                ref={textareaRef}
                id="article-body-editor"
                name="articleBody"
                aria-label={t('editor.bodyAria', { platform: config.name })}
                value={article.body}
                onChange={(e) => onUpdateBody(activePlatform, e.target.value)}
                onKeyDown={handleEditorKeyDown}
                placeholder={t(config.editorPlaceholderKey)}
                spellCheck={false}
                className="min-h-[440px] w-full flex-1 resize-none bg-transparent px-5 py-5 font-mono text-[13.5px] leading-[1.75] text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:outline-none lg:min-h-0"
              />
            </div>
          )}

          {viewMode !== 'edit' && <MarkdownPreview platform={activePlatform} articles={articles} />}
        </div>
      </div>
    </main>
  );
}
