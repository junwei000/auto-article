import { translate, type Locale, type TranslationKey } from '../i18n';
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
  shortLabelKey: TranslationKey;
  descriptionKey: TranslationKey;
  titlePlaceholderKey: TranslationKey;
  editorPlaceholderKey: TranslationKey;
  accentHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  maxTags: number | null;
}

export const PLATFORM_ORDER: PlatformId[] = ['devto', 'medium', 'substack'];

export const PLATFORM_CONFIGS: Record<PlatformId, PlatformConfig> = {
  devto: {
    id: 'devto',
    name: 'Dev.to',
    url: 'https://dev.to/',
    shortLabelKey: 'platform.devto.shortLabel',
    descriptionKey: 'platform.devto.description',
    titlePlaceholderKey: 'platform.devto.titlePlaceholder',
    editorPlaceholderKey: 'platform.devto.editorPlaceholder',
    accentHex: '#0F172A',
    badgeBgClass: 'bg-[#0F172A]',
    badgeTextClass: 'text-white',
    maxTags: 4,
  },
  medium: {
    id: 'medium',
    name: 'Medium',
    url: 'https://medium.com/',
    shortLabelKey: 'platform.medium.shortLabel',
    descriptionKey: 'platform.medium.description',
    titlePlaceholderKey: 'platform.medium.titlePlaceholder',
    editorPlaceholderKey: 'platform.medium.editorPlaceholder',
    accentHex: '#1A8917',
    badgeBgClass: 'bg-[#191919]',
    badgeTextClass: 'text-white',
    maxTags: 5,
  },
  substack: {
    id: 'substack',
    name: 'Substack',
    url: 'https://substack.com/',
    shortLabelKey: 'platform.substack.shortLabel',
    descriptionKey: 'platform.substack.description',
    titlePlaceholderKey: 'platform.substack.titlePlaceholder',
    editorPlaceholderKey: 'platform.substack.editorPlaceholder',
    accentHex: '#FF6719',
    badgeBgClass: 'bg-[#FF6719]',
    badgeTextClass: 'text-white',
    maxTags: null,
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

export function formatPublishModeLabel(
  mode: 'draft' | 'publish' | 'unlisted',
  locale: Locale = 'en',
): string {
  switch (mode) {
    case 'draft':
      return translate(locale, 'publishMode.draft');
    case 'publish':
      return translate(locale, 'publishMode.publish');
    case 'unlisted':
      return translate(locale, 'publishMode.unlisted');
  }
}
