const WORKSPACE_PATH = 'index.html';

export async function openOrFocusWorkspace(): Promise<void> {
  const workspaceUrl = chrome.runtime.getURL(WORKSPACE_PATH);

  if (typeof chrome.runtime.getContexts === 'function') {
    try {
      const contexts = await chrome.runtime.getContexts({
        contextTypes: ['TAB' as chrome.runtime.ContextType],
        documentUrls: [workspaceUrl],
      });
      const matched = contexts.find(
        (ctx) => typeof ctx.tabId === 'number' && ctx.tabId >= 0,
      );

      if (matched && typeof matched.tabId === 'number') {
        await chrome.tabs.update(matched.tabId, { active: true });
        if (typeof matched.windowId === 'number' && matched.windowId >= 0) {
          await chrome.windows.update(matched.windowId, { focused: true });
        }
        return;
      }
    } catch {
      // Fall through to opening a new tab if getContexts fails
    }
  }

  await chrome.tabs.create({ url: workspaceUrl });
}

if (typeof chrome !== 'undefined' && chrome.action?.onClicked) {
  chrome.action.onClicked.addListener(() => {
    void openOrFocusWorkspace();
  });
}
