import { PLATFORM_CONFIGS, PLATFORM_ORDER } from '../data/platforms';
import type {
  AnyPlatformArticle,
  PlatformArticleMap,
  PlatformId,
  ReadinessStatus,
  ValidationIssue,
} from '../types/article';

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getPlatformReadiness(article: AnyPlatformArticle): ReadinessStatus {
  if (!article.enabled) return 'disabled';
  const hasTitle = article.title.trim().length > 0;
  const hasBody = article.body.trim().length > 0;
  if (hasTitle && hasBody) return 'ready';
  if (!hasTitle && !hasBody) return 'empty';
  if (!hasTitle) return 'missing_title';
  return 'missing_body';
}

export function getReadinessLabel(status: ReadinessStatus): string {
  switch (status) {
    case 'ready':
      return '已就绪';
    case 'missing_title':
      return '缺少标题';
    case 'missing_body':
      return '缺少正文';
    case 'empty':
      return '待输入';
    case 'disabled':
      return '已停用';
  }
}

export function getHeaderStatusLabel(status: ReadinessStatus): string {
  switch (status) {
    case 'ready':
      return '已就绪';
    case 'disabled':
      return '未启用';
    default:
      return '待完善';
  }
}

export function getPlatformIssues(
  platformId: PlatformId,
  articles: PlatformArticleMap,
): ValidationIssue[] {
  const article = articles[platformId];
  if (!article.enabled) return [];

  const config = PLATFORM_CONFIGS[platformId];
  const issues: ValidationIssue[] = [];
  const readiness = getPlatformReadiness(article);

  if (readiness === 'empty') {
    issues.push({
      platform: platformId,
      severity: 'error',
      code: 'empty',
      message: `${config.name} 尚未输入标题和正文`,
    });
  } else if (readiness === 'missing_title') {
    issues.push({
      platform: platformId,
      severity: 'error',
      code: 'missing_title',
      message: `${config.name} 缺少文章标题`,
    });
  } else if (readiness === 'missing_body') {
    issues.push({
      platform: platformId,
      severity: 'error',
      code: 'missing_body',
      message: `${config.name} 缺少 Markdown 正文`,
    });
  }

  if (config.maxTags !== null && article.tags.length > config.maxTags) {
    issues.push({
      platform: platformId,
      severity: 'warning',
      code: 'tag_limit',
      message: `${config.name} 标签超出上限（${article.tags.length}/${config.maxTags}）`,
    });
  }

  if (platformId === 'devto') {
    const devto = articles.devto;
    if (!isValidHttpUrl(devto.canonicalUrl)) {
      issues.push({
        platform: 'devto',
        severity: 'warning',
        code: 'invalid_canonical_url',
        message: 'Dev.to Canonical URL 需以 http:// 或 https:// 开头',
      });
    }
    if (!isValidHttpUrl(devto.coverImageUrl)) {
      issues.push({
        platform: 'devto',
        severity: 'warning',
        code: 'invalid_cover_url',
        message: 'Dev.to 封面图链接需以 http:// 或 https:// 开头',
      });
    }
  }

  if (platformId === 'medium') {
    const medium = articles.medium;
    if (!isValidHttpUrl(medium.canonicalUrl)) {
      issues.push({
        platform: 'medium',
        severity: 'warning',
        code: 'invalid_canonical_url',
        message: 'Medium Canonical URL 需以 http:// 或 https:// 开头',
      });
    }
  }

  return issues;
}

export interface PreflightSummary {
  enabledCount: number;
  readyCount: number;
  readyPlatforms: PlatformId[];
  issues: ValidationIssue[];
}

export function getPreflightSummary(articles: PlatformArticleMap): PreflightSummary {
  let enabledCount = 0;
  const readyPlatforms: PlatformId[] = [];
  const issues: ValidationIssue[] = [];

  for (const id of PLATFORM_ORDER) {
    const article = articles[id];
    if (article.enabled) {
      enabledCount += 1;
    }
    if (getPlatformReadiness(article) === 'ready') {
      readyPlatforms.push(id);
    }
    issues.push(...getPlatformIssues(id, articles));
  }

  return {
    enabledCount,
    readyCount: readyPlatforms.length,
    readyPlatforms,
    issues,
  };
}
