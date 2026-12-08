import { translate, type Locale } from '../i18n';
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

export function getReadinessLabel(status: ReadinessStatus, locale: Locale = 'en'): string {
  switch (status) {
    case 'ready':
      return translate(locale, 'readiness.ready');
    case 'missing_title':
      return translate(locale, 'readiness.missing_title');
    case 'missing_body':
      return translate(locale, 'readiness.missing_body');
    case 'empty':
      return translate(locale, 'readiness.empty');
    case 'disabled':
      return translate(locale, 'readiness.disabled');
  }
}

export function getHeaderStatusLabel(status: ReadinessStatus, locale: Locale = 'en'): string {
  switch (status) {
    case 'ready':
      return translate(locale, 'header.status.ready');
    case 'disabled':
      return translate(locale, 'header.status.disabled');
    default:
      return translate(locale, 'header.status.incomplete');
  }
}

export function getPlatformIssues(
  platformId: PlatformId,
  articles: PlatformArticleMap,
  locale: Locale = 'en',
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
      message: translate(locale, 'validation.empty', { platform: config.name }),
    });
  } else if (readiness === 'missing_title') {
    issues.push({
      platform: platformId,
      severity: 'error',
      code: 'missing_title',
      message: translate(locale, 'validation.missing_title', { platform: config.name }),
    });
  } else if (readiness === 'missing_body') {
    issues.push({
      platform: platformId,
      severity: 'error',
      code: 'missing_body',
      message: translate(locale, 'validation.missing_body', { platform: config.name }),
    });
  }

  if (config.maxTags !== null && article.tags.length > config.maxTags) {
    issues.push({
      platform: platformId,
      severity: 'warning',
      code: 'tag_limit',
      message: translate(locale, 'validation.tag_limit', {
        platform: config.name,
        count: article.tags.length,
        max: config.maxTags,
      }),
    });
  }

  if (platformId === 'devto') {
    const devto = articles.devto;
    if (!isValidHttpUrl(devto.canonicalUrl)) {
      issues.push({
        platform: 'devto',
        severity: 'warning',
        code: 'invalid_canonical_url',
        message: translate(locale, 'validation.invalid_canonical_url', { platform: config.name }),
      });
    }
    if (!isValidHttpUrl(devto.coverImageUrl)) {
      issues.push({
        platform: 'devto',
        severity: 'warning',
        code: 'invalid_cover_url',
        message: translate(locale, 'validation.invalid_cover_url', { platform: config.name }),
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
        message: translate(locale, 'validation.invalid_canonical_url', { platform: config.name }),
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

export function getPreflightSummary(
  articles: PlatformArticleMap,
  locale: Locale = 'en',
): PreflightSummary {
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
    issues.push(...getPlatformIssues(id, articles, locale));
  }

  return {
    enabledCount,
    readyCount: readyPlatforms.length,
    readyPlatforms,
    issues,
  };
}
