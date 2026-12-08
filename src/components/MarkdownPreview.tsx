import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PLATFORM_CONFIGS } from '../data/platforms';
import type { PlatformArticleMap, PlatformId } from '../types/article';
import { PlatformIcon } from './PlatformBadge';

interface MarkdownPreviewProps {
  platform: PlatformId;
  articles: PlatformArticleMap;
}

export function MarkdownPreview({ platform, articles }: MarkdownPreviewProps) {
  const config = PLATFORM_CONFIGS[platform];
  const article = articles[platform];
  const subtitle =
    platform === 'medium'
      ? articles.medium.subtitle
      : platform === 'substack'
        ? articles.substack.subtitle
        : '';

  const hasContent =
    article.title.trim().length > 0 ||
    subtitle.trim().length > 0 ||
    article.body.trim().length > 0;

  return (
    <div
      data-testid="markdown-preview"
      className="h-full overflow-y-auto bg-white px-6 py-6 sm:px-8"
    >
      <div className="mx-auto max-w-[680px]">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <PlatformIcon platform={platform} size="sm" />
            <span className="text-xs font-medium text-slate-500">{config.name} 实时排版预览</span>
          </div>
          {platform === 'devto' && articles.devto.series.trim() && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              系列：{articles.devto.series.trim()}
            </span>
          )}
        </div>

        {!hasContent ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#FAFBFD] px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-500">右侧将实时渲染 {config.name} 排版效果</p>
            <p className="mt-1.5 text-xs text-slate-400">
              在左侧输入标题与 Markdown 正文，或点击顶部「填入示例」快速预览
            </p>
          </div>
        ) : (
          <article>
            {article.title.trim() ? (
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[26px] sm:leading-[1.28]">
                {article.title}
              </h1>
            ) : (
              <p className="text-lg font-medium text-slate-300 italic">（尚未输入文章标题）</p>
            )}

            {subtitle.trim() && (
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-500">{subtitle}</p>
            )}

            {article.tags.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 border-t border-slate-100 pt-6">
              {article.body.trim() ? (
                <div className="editorial-prose">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: ({ href, children, ...props }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          {...props}
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {article.body}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">尚未输入 Markdown 正文...</p>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
