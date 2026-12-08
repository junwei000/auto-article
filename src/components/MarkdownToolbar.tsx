import {
  Bold,
  Code,
  FileCode2,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  Minus,
  Quote,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { TranslationKey } from '../i18n';
import { useI18n } from '../i18n/context';
import type { MarkdownFormatAction, TextMetrics } from '../lib/markdown';

interface MarkdownToolbarProps {
  metrics: TextMetrics;
  disabled?: boolean;
  onFormat: (action: MarkdownFormatAction) => void;
}

interface ToolbarItem {
  action: MarkdownFormatAction;
  labelKey: TranslationKey;
  icon: ReactNode;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { action: 'h2', labelKey: 'toolbar.h2', icon: <Heading2 className="h-3.5 w-3.5" /> },
  { action: 'h3', labelKey: 'toolbar.h3', icon: <Heading3 className="h-3.5 w-3.5" /> },
  { action: 'bold', labelKey: 'toolbar.bold', icon: <Bold className="h-3.5 w-3.5" /> },
  { action: 'italic', labelKey: 'toolbar.italic', icon: <Italic className="h-3.5 w-3.5" /> },
  { action: 'link', labelKey: 'toolbar.link', icon: <Link2 className="h-3.5 w-3.5" /> },
  { action: 'inlineCode', labelKey: 'toolbar.inlineCode', icon: <Code className="h-3.5 w-3.5" /> },
  { action: 'codeBlock', labelKey: 'toolbar.codeBlock', icon: <FileCode2 className="h-3.5 w-3.5" /> },
  { action: 'quote', labelKey: 'toolbar.quote', icon: <Quote className="h-3.5 w-3.5" /> },
  { action: 'bulletList', labelKey: 'toolbar.bulletList', icon: <List className="h-3.5 w-3.5" /> },
  { action: 'hr', labelKey: 'toolbar.hr', icon: <Minus className="h-3.5 w-3.5" /> },
];

export function MarkdownToolbar({ metrics, disabled = false, onFormat }: MarkdownToolbarProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-4 py-2">
      <div
        className="flex flex-wrap items-center gap-0.5"
        role="toolbar"
        aria-label={t('toolbar.ariaLabel')}
      >
        {TOOLBAR_ITEMS.map((item) => {
          const label = t(item.labelKey);
          return (
            <button
              key={item.action}
              type="button"
              disabled={disabled}
              title={label}
              aria-label={label}
              onClick={() => onFormat(item.action)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item.icon}
              <span className="hidden 2xl:inline">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 text-[11px] tabular-nums text-slate-500">
        <span>{t('toolbar.words', { count: metrics.words })}</span>
        <span className="text-slate-300">·</span>
        <span>{t('toolbar.chars', { count: metrics.characters })}</span>
        <span className="text-slate-300">·</span>
        <span>{t('toolbar.readingTime', { minutes: metrics.readingMinutes })}</span>
      </div>
    </div>
  );
}
