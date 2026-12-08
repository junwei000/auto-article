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
  });
});
