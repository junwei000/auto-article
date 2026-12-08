import type {
  DevtoArticle,
  MediumArticle,
  PlatformArticleMap,
  PlatformId,
  SubstackArticle,
  WorkspaceState,
} from '../types/article';

export interface PlatformConfig {
  id: PlatformId;
  name: string;
  url: string;
  shortLabel: string;
  description: string;
  accentHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  maxTags: number | null;
  editorPlaceholder: string;
  titlePlaceholder: string;
}

export const PLATFORM_ORDER: PlatformId[] = ['devto', 'medium', 'substack'];

export const PLATFORM_CONFIGS: Record<PlatformId, PlatformConfig> = {
  devto: {
    id: 'devto',
    name: 'Dev.to',
    url: 'https://dev.to/',
    shortLabel: '技术社区',
    description: '适合技术教程、开源实践与代码深析',
    accentHex: '#0F172A',
    badgeBgClass: 'bg-[#0F172A]',
    badgeTextClass: 'text-white',
    maxTags: 4,
    titlePlaceholder: '输入面向 Dev.to 开发者读者的 SEO 标题...',
    editorPlaceholder:
      '粘贴或输入外部 AI 为 Dev.to 生成的 Markdown 正文...\n\n支持 GFM 代码块、表格、引用与标题层级。',
  },
  medium: {
    id: 'medium',
    name: 'Medium',
    url: 'https://medium.com/',
    shortLabel: '深度专栏',
    description: '适合行业洞察、产品方法论与叙事长文',
    accentHex: '#1A8917',
    badgeBgClass: 'bg-[#191919]',
    badgeTextClass: 'text-white',
    maxTags: 5,
    titlePlaceholder: '输入适合 Medium 推荐流的清晰主标题...',
    editorPlaceholder:
      '粘贴或输入外部 AI 为 Medium 生成的 Markdown 正文...\n\n建议配合副标题与简洁分段，提升长文完读率。',
  },
  substack: {
    id: 'substack',
    name: 'Substack',
    url: 'https://substack.com/',
    shortLabel: '订阅通讯',
    description: '适合周期专栏、邮件通讯与读者深度沉淀',
    accentHex: '#FF6719',
    badgeBgClass: 'bg-[#FF6719]',
    badgeTextClass: 'text-white',
    maxTags: null,
    titlePlaceholder: '输入 Substack 专栏 / 邮件通讯标题...',
    editorPlaceholder:
      '粘贴或输入外部 AI 为 Substack 生成的 Markdown 正文...\n\n可同步配置受众范围与邮件推送选项。',
  },
};

export function createEmptyDevtoArticle(enabled = true): DevtoArticle {
  return {
    enabled,
    title: '',
    body: '',
    tags: [],
    canonicalUrl: '',
    coverImageUrl: '',
    series: '',
    publishMode: 'draft',
  };
}

export function createEmptyMediumArticle(enabled = true): MediumArticle {
  return {
    enabled,
    title: '',
    subtitle: '',
    body: '',
    tags: [],
    canonicalUrl: '',
    publishMode: 'draft',
  };
}

export function createEmptySubstackArticle(enabled = true): SubstackArticle {
  return {
    enabled,
    title: '',
    subtitle: '',
    body: '',
    tags: [],
    audience: 'everyone',
    sendEmail: true,
    publishMode: 'draft',
  };
}

export function createEmptyArticles(): PlatformArticleMap {
  return {
    devto: createEmptyDevtoArticle(true),
    medium: createEmptyMediumArticle(true),
    substack: createEmptySubstackArticle(true),
  };
}

export function createInitialWorkspaceState(): WorkspaceState {
  return {
    activePlatform: 'devto',
    viewMode: 'split',
    articles: createEmptyArticles(),
    updatedAt: null,
  };
}

export function formatPublishModeLabel(mode: 'draft' | 'publish' | 'unlisted'): string {
  switch (mode) {
    case 'draft':
      return '草稿';
    case 'publish':
      return '立即发布';
    case 'unlisted':
      return '不公开列出';
  }
}
