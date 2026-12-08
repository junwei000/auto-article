const WORKSPACE_PATH = 'index.html';

async function openOrFocusWorkspace(): Promise<void> {
  const workspaceUrl = chrome.runtime.getURL(WORKSPACE_PATH);
  const existingTabs = await chrome.tabs.query({});
  const matchedTab = existingTabs.find(
    (tab) =>
      typeof tab.url === 'string' &&
      (tab.url === workspaceUrl || tab.url.startsWith(`${workspaceUrl}#`) || tab.url.startsWith(`${workspaceUrl}?`)),
  );

  if (matchedTab && typeof matchedTab.id === 'number') {
    await chrome.tabs.update(matchedTab.id, { active: true });
    if (typeof matchedTab.windowId === 'number') {
      await chrome.windows.update(matchedTab.windowId, { focused: true });
    }
    return;
  }

  await chrome.tabs.create({ url: workspaceUrl });
}

chrome.action.onClicked.addListener(() => {
  void openOrFocusWorkspace();
});
