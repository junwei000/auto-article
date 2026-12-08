import { ChevronDown, ChevronUp, SlidersHorizontal, AlertTriangle } from 'lucide-react';
import { formatPublishModeLabel, PLATFORM_CONFIGS } from '../data/platforms';
import { isValidHttpUrl } from '../lib/validation';
import type {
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
}

export function PlatformSettingsPanel({
  platform,
  articles,
  expanded,
  onToggleExpand,
  onUpdateDevto,
  onUpdateMedium,
  onUpdateSubstack,
}: PlatformSettingsPanelProps) {
  const config = PLATFORM_CONFIGS[platform];
  const article = articles[platform];

  const summaryItems: string[] = [];
  let hasWarning = false;

  if (platform === 'devto') {
    const devto = articles.devto;
    summaryItems.push(formatPublishModeLabel(devto.publishMode));
    summaryItems.push(`${devto.tags.length} 个标签`);
    if (devto.canonicalUrl.trim()) summaryItems.push('已设 Canonical URL');
    if (devto.series.trim()) summaryItems.push(`系列：${devto.series.trim()}`);
    if (
      devto.tags.length > 4 ||
      !isValidHttpUrl(devto.canonicalUrl) ||
      !isValidHttpUrl(devto.coverImageUrl)
    ) {
      hasWarning = true;
    }
  } else if (platform === 'medium') {
    const medium = articles.medium;
    summaryItems.push(formatPublishModeLabel(medium.publishMode));
    summaryItems.push(`${medium.tags.length} 个标签`);
    if (medium.subtitle.trim()) summaryItems.push('已设副标题');
    if (medium.canonicalUrl.trim()) summaryItems.push('已设 Canonical URL');
    if (medium.tags.length > 5 || !isValidHttpUrl(medium.canonicalUrl)) {
      hasWarning = true;
    }
  } else {
    const substack = articles.substack;
    summaryItems.push(formatPublishModeLabel(substack.publishMode));
    summaryItems.push(substack.audience === 'everyone' ? '全部读者' : '仅付费订阅');
    summaryItems.push(substack.sendEmail ? '同步发邮件' : '仅网页发布');
    if (substack.tags.length > 0) summaryItems.push(`${substack.tags.length} 个标签`);
  }

  return (
    <section
      aria-label={`${config.name} SEO 与发布参数`}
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
          <span className="text-xs font-semibold text-slate-700">SEO 与发布参数</span>
          <span className="text-slate-300">|</span>
          <span className="truncate text-xs text-slate-500">{summaryItems.join(' · ')}</span>
          {hasWarning && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200/80">
              <AlertTriangle className="h-3 w-3" />
              需检查
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-500">
          <span>{expanded ? '收起' : '展开配置'}</span>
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
                  placeholder="例如 typescript, seo, webdev（最多 4 个）"
                  onChange={(tags) => onUpdateDevto({ tags })}
                />
              </div>

              <div>
                <label
                  htmlFor="devto-canonical-url"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  Canonical URL（原文规范链接）
                </label>
                <input
                  id="devto-canonical-url"
                  type="url"
                  value={articles.devto.canonicalUrl}
                  onChange={(e) => onUpdateDevto({ canonicalUrl: e.target.value })}
                  placeholder="https://yourdomain.com/blog/post-slug"
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    !isValidHttpUrl(articles.devto.canonicalUrl)
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
                {!isValidHttpUrl(articles.devto.canonicalUrl) && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    请输入以 http:// 或 https:// 开头的有效链接
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="devto-cover-url"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  封面图 URL（Cover Image）
                </label>
                <input
                  id="devto-cover-url"
                  type="url"
                  value={articles.devto.coverImageUrl}
                  onChange={(e) => onUpdateDevto({ coverImageUrl: e.target.value })}
                  placeholder="https://yourdomain.com/images/cover.png"
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    !isValidHttpUrl(articles.devto.coverImageUrl)
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
                {!isValidHttpUrl(articles.devto.coverImageUrl) && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    请输入以 http:// 或 https:// 开头的有效图片链接
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="devto-series"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  所属系列（Series）
                </label>
                <input
                  id="devto-series"
                  type="text"
                  value={articles.devto.series}
                  onChange={(e) => onUpdateDevto({ series: e.target.value })}
                  placeholder="例如 Developer SEO Architecture"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-600">发布状态</span>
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
                      {formatPublishModeLabel(mode)}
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
                  副标题（Subtitle）
                </label>
                <input
                  id="medium-subtitle"
                  type="text"
                  value={articles.medium.subtitle}
                  onChange={(e) => onUpdateMedium({ subtitle: e.target.value })}
                  placeholder="补充文章核心看点，提升 Medium 列表卡片点击率..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <TagInput
                  tags={articles.medium.tags}
                  maxTags={5}
                  placeholder="输入 Medium 话题标签（最多 5 个）"
                  onChange={(tags) => onUpdateMedium({ tags })}
                />
              </div>

              <div>
                <label
                  htmlFor="medium-canonical-url"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  Canonical URL（原文规范链接）
                </label>
                <input
                  id="medium-canonical-url"
                  type="url"
                  value={articles.medium.canonicalUrl}
                  onChange={(e) => onUpdateMedium({ canonicalUrl: e.target.value })}
                  placeholder="https://yourdomain.com/blog/post-slug"
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none ${
                    !isValidHttpUrl(articles.medium.canonicalUrl)
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200'
                  }`}
                />
                {!isValidHttpUrl(articles.medium.canonicalUrl) && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    请输入以 http:// 或 https:// 开头的有效链接
                  </p>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-600">发布状态</span>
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
                      {formatPublishModeLabel(mode)}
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
                  副标题（Subtitle / 邮件摘要）
                </label>
                <input
                  id="substack-subtitle"
                  type="text"
                  value={articles.substack.subtitle}
                  onChange={(e) => onUpdateSubstack({ subtitle: e.target.value })}
                  placeholder="将显示在专栏正文上方与订阅邮件预览中..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <TagInput
                  tags={articles.substack.tags}
                  maxTags={null}
                  placeholder="输入专栏标签后按回车或逗号添加"
                  onChange={(tags) => onUpdateSubstack({ tags })}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">可见受众</span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-[#F7F8FA] p-0.5">
                    {(
                      [
                        ['everyone', '全部读者'],
                        ['paid', '仅付费订阅'],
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
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">发布状态</span>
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
                        {formatPublishModeLabel(mode)}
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
                  <span>发布时向订阅者发送邮件通讯（Send as email）</span>
                </label>
              </div>
            </div>
          )}

          {!article.enabled && (
            <p className="mt-3 text-[11px] text-slate-400">
              当前平台已停用，配置仍会自动保留；重新开启开关即可参与一键发布。
            </p>
          )}
        </div>
      )}
    </section>
  );
}
