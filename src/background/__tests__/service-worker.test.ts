import { afterEach, describe, expect, it, vi } from 'vitest';
import { openOrFocusWorkspace } from '../service-worker';

const WORKSPACE_URL = 'chrome-extension://auto-article-id/index.html';

describe('background service worker openOrFocusWorkspace', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('focuses an existing workspace tab via chrome.runtime.getContexts without tabs permission', async () => {
    const getContexts = vi.fn(async () => [
      {
        contextId: 'ctx-1',
        contextType: 'TAB',
        documentUrl: WORKSPACE_URL,
        tabId: 42,
        windowId: 7,
      },
    ]);
    const tabsUpdate = vi.fn(async () => ({}));
    const tabsCreate = vi.fn(async () => ({}));
    const windowsUpdate = vi.fn(async () => ({}));

    vi.stubGlobal('chrome', {
      runtime: {
        getURL: vi.fn(() => WORKSPACE_URL),
        getContexts,
      },
      tabs: {
        update: tabsUpdate,
        create: tabsCreate,
      },
      windows: {
        update: windowsUpdate,
      },
    });

    await openOrFocusWorkspace();

    expect(getContexts).toHaveBeenCalledWith({
      contextTypes: ['TAB'],
      documentUrls: [WORKSPACE_URL],
    });
    expect(tabsUpdate).toHaveBeenCalledWith(42, { active: true });
    expect(windowsUpdate).toHaveBeenCalledWith(7, { focused: true });
    expect(tabsCreate).not.toHaveBeenCalled();
  });

  it('creates a new tab when no existing workspace tab context is found', async () => {
    const getContexts = vi.fn(async () => [
      {
        contextId: 'ctx-none',
        contextType: 'TAB',
        documentUrl: WORKSPACE_URL,
        tabId: -1,
        windowId: -1,
      },
    ]);
    const tabsUpdate = vi.fn(async () => ({}));
    const tabsCreate = vi.fn(async () => ({}));

    vi.stubGlobal('chrome', {
      runtime: {
        getURL: vi.fn(() => WORKSPACE_URL),
        getContexts,
      },
      tabs: {
        update: tabsUpdate,
        create: tabsCreate,
      },
      windows: {
        update: vi.fn(async () => ({})),
      },
    });

    await openOrFocusWorkspace();

    expect(tabsUpdate).not.toHaveBeenCalled();
    expect(tabsCreate).toHaveBeenCalledWith({ url: WORKSPACE_URL });
  });

  it('falls back to chrome.tabs.create when chrome.runtime.getContexts is unavailable or throws', async () => {
    const tabsCreate = vi.fn(async () => ({}));

    vi.stubGlobal('chrome', {
      runtime: {
        getURL: vi.fn(() => WORKSPACE_URL),
      },
      tabs: {
        update: vi.fn(async () => ({})),
        create: tabsCreate,
      },
      windows: {
        update: vi.fn(async () => ({})),
      },
    });

    await openOrFocusWorkspace();
    expect(tabsCreate).toHaveBeenCalledTimes(1);
    expect(tabsCreate).toHaveBeenCalledWith({ url: WORKSPACE_URL });

    // Also verify graceful fallback when getContexts rejects
    vi.stubGlobal('chrome', {
      runtime: {
        getURL: vi.fn(() => WORKSPACE_URL),
        getContexts: vi.fn(async () => {
          throw new Error('Unsupported context filter');
        }),
      },
      tabs: {
        update: vi.fn(async () => ({})),
        create: tabsCreate,
      },
      windows: {
        update: vi.fn(async () => ({})),
      },
    });

    await openOrFocusWorkspace();
    expect(tabsCreate).toHaveBeenCalledTimes(2);
  });
});
