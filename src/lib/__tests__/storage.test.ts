import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createInitialWorkspaceState } from '../../data/platforms';
import { loadWorkspaceState, saveWorkspaceState, STORAGE_KEY } from '../storage';

describe('workspace storage adapter', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('persists and restores workspace state via localStorage fallback', async () => {
    const state = createInitialWorkspaceState();
    state.activePlatform = 'medium';
    state.articles.medium.title = 'Persisted Medium Title';
    state.articles.medium.body = 'Persisted Medium Body';
    state.articles.devto.enabled = false;
    state.updatedAt = 1700000000000;

    await saveWorkspaceState(state);
    const restored = await loadWorkspaceState();

    expect(restored.activePlatform).toBe('medium');
    expect(restored.articles.medium.title).toBe('Persisted Medium Title');
    expect(restored.articles.medium.body).toBe('Persisted Medium Body');
    expect(restored.articles.devto.enabled).toBe(false);
    expect(restored.articles.substack.title).toBe('');
  });

  it('uses chrome.storage.local when available', async () => {
    const memory: Record<string, unknown> = {};
    const getMock = vi.fn(async (key: string) => ({ [key]: memory[key] }));
    const setMock = vi.fn(async (items: Record<string, unknown>) => {
      Object.assign(memory, items);
    });

    vi.stubGlobal('chrome', {
      storage: {
        local: {
          get: getMock,
          set: setMock,
        },
      },
    });

    const state = createInitialWorkspaceState();
    state.articles.substack.title = 'Chrome Storage Substack';
    await saveWorkspaceState(state);
    expect(setMock).toHaveBeenCalledWith({ [STORAGE_KEY]: state });

    const restored = await loadWorkspaceState();
    expect(getMock).toHaveBeenCalledWith(STORAGE_KEY);
    expect(restored.articles.substack.title).toBe('Chrome Storage Substack');
  });

  it('recovers gracefully from corrupt localStorage JSON', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    const restored = await loadWorkspaceState();
    expect(restored.activePlatform).toBe('devto');
    expect(restored.articles.devto.enabled).toBe(true);
    expect(restored.articles.ameba.enabled).toBe(true);
    expect(restored.articles.ameba.publishMode).toBe('draft');
  });

  it('migrates legacy 3-platform storage seamlessly by adding default Ameba without losing existing drafts', async () => {
    const legacyState = {
      activePlatform: 'medium',
      viewMode: 'edit',
      updatedAt: 1700000001234,
      articles: {
        devto: {
          enabled: true,
          title: 'Legacy Dev.to Title',
          body: 'Legacy Dev.to Body',
          tags: ['typescript'],
          canonicalUrl: 'https://example.dev/legacy',
          coverImageUrl: '',
          series: 'Legacy Series',
          publishMode: 'publish',
        },
        medium: {
          enabled: false,
          title: 'Legacy Medium Title',
          subtitle: 'Legacy Subtitle',
          body: 'Legacy Medium Body',
          tags: ['SEO'],
          canonicalUrl: '',
          publishMode: 'unlisted',
        },
        substack: {
          enabled: true,
          title: 'Legacy Substack Title',
          subtitle: 'Substack sub',
          body: 'Legacy Substack Body',
          tags: ['newsletter'],
          audience: 'paid',
          sendEmail: false,
          publishMode: 'draft',
        },
      },
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(legacyState));
    const restored = await loadWorkspaceState();

    // All legacy drafts preserved intact
    expect(restored.activePlatform).toBe('medium');
    expect(restored.viewMode).toBe('edit');
    expect(restored.articles.devto.title).toBe('Legacy Dev.to Title');
    expect(restored.articles.devto.publishMode).toBe('publish');
    expect(restored.articles.medium.enabled).toBe(false);
    expect(restored.articles.medium.publishMode).toBe('unlisted');
    expect(restored.articles.substack.audience).toBe('paid');
    expect(restored.articles.substack.sendEmail).toBe(false);

    // Ameba seamlessly populated with clean defaults
    expect(restored.articles.ameba).toEqual({
      enabled: true,
      title: '',
      body: '',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
    });
  });

  it('sanitizes Ameba hashtags and publishMode accurately', async () => {
    const raw = {
      activePlatform: 'ameba',
      viewMode: 'split',
      updatedAt: 1700000009999,
      articles: {
        ameba: {
          enabled: true,
          title: 'Ameba Post',
          body: 'Body text',
          seoTitle: 'SEO Display Title',
          tags: ['#アメブロ', '＃SEO', 'seo', '  ブログ  '],
          publishMode: 'fill',
        },
      },
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    const restored = await loadWorkspaceState();

    expect(restored.activePlatform).toBe('ameba');
    expect(restored.articles.ameba.seoTitle).toBe('SEO Display Title');
    expect(restored.articles.ameba.tags).toEqual(['アメブロ', 'SEO', 'ブログ']);
    expect(restored.articles.ameba.publishMode).toBe('fill');
  });
});
