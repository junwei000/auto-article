import {
  createEmptyAmebaArticle,
  createEmptyDevtoArticle,
  createEmptyMediumArticle,
  createEmptySubstackArticle,
  createInitialWorkspaceState,
} from '../data/platforms';
import type {
  AmebaArticle,
  DevtoArticle,
  MediumArticle,
  PlatformId,
  SubstackArticle,
  ViewMode,
  WorkspaceState,
} from '../types/article';
import { normalizeHashtag } from './ameba-html';

export const STORAGE_KEY = 'auto-article:workspace:v1';

function hasChromeLocalStorage(): boolean {
  return (
    typeof chrome !== 'undefined' &&
    typeof chrome.storage !== 'undefined' &&
    typeof chrome.storage.local !== 'undefined' &&
    typeof chrome.storage.local.get === 'function' &&
    typeof chrome.storage.local.set === 'function'
  );
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function sanitizeAmebaTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const cleaned = normalizeHashtag(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
}

function isPlatformId(value: unknown): value is PlatformId {
  return value === 'devto' || value === 'medium' || value === 'substack' || value === 'ameba';
}

function isViewMode(value: unknown): value is ViewMode {
  return value === 'edit' || value === 'split' || value === 'preview';
}

function sanitizeDevto(raw: unknown): DevtoArticle {
  const base = createEmptyDevtoArticle(true);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : base.enabled,
    title: typeof r.title === 'string' ? r.title : base.title,
    body: typeof r.body === 'string' ? r.body : base.body,
    tags: sanitizeStringArray(r.tags),
    canonicalUrl: typeof r.canonicalUrl === 'string' ? r.canonicalUrl : base.canonicalUrl,
    coverImageUrl: typeof r.coverImageUrl === 'string' ? r.coverImageUrl : base.coverImageUrl,
    series: typeof r.series === 'string' ? r.series : base.series,
    publishMode: r.publishMode === 'publish' ? 'publish' : 'draft',
  };
}

function sanitizeMedium(raw: unknown): MediumArticle {
  const base = createEmptyMediumArticle(true);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : base.enabled,
    title: typeof r.title === 'string' ? r.title : base.title,
    subtitle: typeof r.subtitle === 'string' ? r.subtitle : base.subtitle,
    body: typeof r.body === 'string' ? r.body : base.body,
    tags: sanitizeStringArray(r.tags),
    canonicalUrl: typeof r.canonicalUrl === 'string' ? r.canonicalUrl : base.canonicalUrl,
    publishMode:
      r.publishMode === 'publish' || r.publishMode === 'unlisted' ? r.publishMode : 'draft',
  };
}

function sanitizeSubstack(raw: unknown): SubstackArticle {
  const base = createEmptySubstackArticle(true);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : base.enabled,
    title: typeof r.title === 'string' ? r.title : base.title,
    subtitle: typeof r.subtitle === 'string' ? r.subtitle : base.subtitle,
    body: typeof r.body === 'string' ? r.body : base.body,
    tags: sanitizeStringArray(r.tags),
    audience: r.audience === 'paid' ? 'paid' : 'everyone',
    sendEmail: typeof r.sendEmail === 'boolean' ? r.sendEmail : base.sendEmail,
    publishMode: r.publishMode === 'publish' ? 'publish' : 'draft',
  };
}

function sanitizeAmeba(raw: unknown): AmebaArticle {
  const base = createEmptyAmebaArticle(true);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : base.enabled,
    title: typeof r.title === 'string' ? r.title : base.title,
    body: typeof r.body === 'string' ? r.body : base.body,
    seoTitle: typeof r.seoTitle === 'string' ? r.seoTitle : base.seoTitle,
    tags: sanitizeAmebaTags(r.tags),
    publishMode:
      r.publishMode === 'fill' || r.publishMode === 'publish' ? r.publishMode : 'draft',
  };
}

export function sanitizeWorkspaceState(raw: unknown): WorkspaceState {
  const fallback = createInitialWorkspaceState();
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  const articlesObj =
    r.articles && typeof r.articles === 'object' ? (r.articles as Record<string, unknown>) : {};

  return {
    activePlatform: isPlatformId(r.activePlatform) ? r.activePlatform : fallback.activePlatform,
    viewMode: isViewMode(r.viewMode) ? r.viewMode : fallback.viewMode,
    articles: {
      devto: sanitizeDevto(articlesObj.devto),
      medium: sanitizeMedium(articlesObj.medium),
      substack: sanitizeSubstack(articlesObj.substack),
      ameba: sanitizeAmeba(articlesObj.ameba),
    },
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : null,
  };
}

export async function loadWorkspaceState(): Promise<WorkspaceState> {
  if (hasChromeLocalStorage()) {
    try {
      const result = await chrome.storage.local.get(STORAGE_KEY);
      if (result && result[STORAGE_KEY]) {
        return sanitizeWorkspaceState(result[STORAGE_KEY]);
      }
      return createInitialWorkspaceState();
    } catch {
      return createInitialWorkspaceState();
    }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialWorkspaceState();
    return sanitizeWorkspaceState(JSON.parse(raw));
  } catch {
    return createInitialWorkspaceState();
  }
}

export async function saveWorkspaceState(state: WorkspaceState): Promise<void> {
  if (hasChromeLocalStorage()) {
    await chrome.storage.local.set({ [STORAGE_KEY]: state });
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in preview/private browsing
  }
}
