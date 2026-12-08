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
import type { MarkdownFormatAction, TextMetrics } from '../lib/markdown';

interface MarkdownToolbarProps {
  metrics: TextMetrics;
  disabled?: boolean;
  onFormat: (action: MarkdownFormatAction) => void;
}

interface ToolbarItem {
  action: MarkdownFormatAction;
  label: string;
  icon: ReactNode;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { action: 'h2', label: 'H2', icon: <Heading2 className="h-3.5 w-3.5" /> },
  { action: 'h3', label: 'H3', icon: <Heading3 className="h-3.5 w-3.5" /> },
  { action: 'bold', label: '加粗', icon: <Bold className="h-3.5 w-3.5" /> },
  { action: 'italic', label: '斜体', icon: <Italic className="h-3.5 w-3.5" /> },
  { action: 'link', label: '链接', icon: <Link2 className="h-3.5 w-3.5" /> },
  { action: 'inlineCode', label: '行内代码', icon: <Code className="h-3.5 w-3.5" /> },
  { action: 'codeBlock', label: '代码块', icon: <FileCode2 className="h-3.5 w-3.5" /> },
  { action: 'quote', label: '引用', icon: <Quote className="h-3.5 w-3.5" /> },
  { action: 'bulletList', label: '无序列表', icon: <List className="h-3.5 w-3.5" /> },
  { action: 'hr', label: '分割线', icon: <Minus className="h-3.5 w-3.5" /> },
];

export function MarkdownToolbar({ metrics, disabled = false, onFormat }: MarkdownToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-4 py-2">
      <div className="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Markdown 格式工具栏">
        {TOOLBAR_ITEMS.map((item) => (
          <button
            key={item.action}
            type="button"
            disabled={disabled}
            title={item.label}
            aria-label={item.label}
            onClick={() => onFormat(item.action)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {item.icon}
            <span className="hidden 2xl:inline">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 text-[11px] tabular-nums text-slate-500">
        <span>{metrics.words} 词</span>
        <span className="text-slate-300">·</span>
        <span>{metrics.characters} 字符</span>
        <span className="text-slate-300">·</span>
        <span>{metrics.readingMinutes > 0 ? `约 ${metrics.readingMinutes} 分钟阅读` : '约 0 分钟阅读'}</span>
      </div>
    </div>
  );
}
