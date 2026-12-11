import { AMEBA_PUBLISH_MESSAGE_TYPE, type AmebaPublishPayload, type AmebaPublishResult } from '../types/article';
import { publishToAmebaTab } from './ameba-publisher';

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

function isValidAmebaPublishPayload(value: unknown): value is AmebaPublishPayload {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.title === 'string' &&
    typeof v.bodyHtml === 'string' &&
    typeof v.seoTitle === 'string' &&
    Array.isArray(v.tags) &&
    v.tags.every((item) => typeof item === 'string') &&
    (v.publishMode === 'fill' || v.publishMode === 'draft' || v.publishMode === 'publish')
  );
}

export function handleRuntimeMessage(
  message: unknown,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: AmebaPublishResult) => void,
): boolean | void {
  if (!message || typeof message !== 'object') return;
  const msg = message as { type?: unknown; payload?: unknown };
  if (msg.type !== AMEBA_PUBLISH_MESSAGE_TYPE) return;

  if (!isValidAmebaPublishPayload(msg.payload)) {
    sendResponse({
      ok: false,
      code: 'UNEXPECTED_ERROR',
      message: 'Invalid Ameba publish payload.',
      warnings: [],
      steps: [{ step: 'validate_payload', status: 'failed', detail: 'Invalid payload shape' }],
    });
    return;
  }

  void publishToAmebaTab(msg.payload)
    .then((result) => {
      sendResponse(result);
    })
    .catch((err: unknown) => {
      const detail = err instanceof Error ? err.message : String(err);
      sendResponse({
        ok: false,
        code: 'UNEXPECTED_ERROR',
        message: detail,
        warnings: [],
        steps: [{ step: 'unexpected', status: 'failed', detail }],
      });
    });

  return true;
}

if (typeof chrome !== 'undefined' && chrome.action?.onClicked) {
  chrome.action.onClicked.addListener(() => {
    void openOrFocusWorkspace();
  });
}

if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener(handleRuntimeMessage);
}
