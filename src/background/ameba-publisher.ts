import {
  AMEBA_EDITOR_URL,
  type AmebaFilledSummary,
  type AmebaPublishPayload,
  type AmebaPublishResult,
  type AmebaStepLog,
} from '../types/article';

export const TAB_LOAD_TIMEOUT_MS = 25_000;
export const EDITOR_READY_TIMEOUT_MS = 15_000;
export const MAX_AMEBA_HASHTAGS = 10;

export interface AmebaFillerArgs {
  title: string;
  bodyHtml: string;
  seoTitle: string;
  tags: string[];
  publishMode: 'fill' | 'draft' | 'publish';
  editorTimeoutMs?: number;
  tagDelayMs?: number;
  postSubmitDelayMs?: number;
}

/**
 * Self-contained DOM automation script injected into the Ameba Blog editor tab via
 * `chrome.scripting.executeScript`.
 *
 * IMPORTANT: Because Chrome serializes this function with `.toString()` before executing
 * in the target page's isolated world, it MUST NOT reference any outer imports, helpers,
 * or module-level constants.
 */
export async function injectableAmebaEditorFiller(
  args: AmebaFillerArgs,
): Promise<AmebaPublishResult> {
  const editorTimeoutMs = typeof args.editorTimeoutMs === 'number' ? args.editorTimeoutMs : 15_000;
  const tagDelayMs = typeof args.tagDelayMs === 'number' ? args.tagDelayMs : 120;
  const postSubmitDelayMs = typeof args.postSubmitDelayMs === 'number' ? args.postSubmitDelayMs : 800;

  const warnings: string[] = [];
  const steps: AmebaStepLog[] = [];
  const filled: AmebaFilledSummary = {
    title: false,
    bodyMethod: 'none',
    bodyTextLength: 0,
    seoTitle: false,
    tagsAdded: 0,
    tagsRequested: args.tags.length,
  };

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms);
    });

  const hasRealLayoutEngine = (): boolean => {
    if (!document.body || typeof document.body.getBoundingClientRect !== 'function') return false;
    const rect = document.body.getBoundingClientRect();
    return rect.width > 0 || rect.height > 0;
  };

  const isZeroDimension = (inlineVal: string, computedVal: string): boolean => {
    const iVal = inlineVal.trim();
    const cVal = computedVal.trim();
    return iVal === '0px' || iVal === '0' || cVal === '0px';
  };

  const isZeroSizedCss = (el: HTMLElement, style: CSSStyleDeclaration): boolean =>
    isZeroDimension(el.style.width, style.width) ||
    isZeroDimension(el.style.height, style.height);

  const isClipsOverflow = (val: string): boolean => {
    const trimmed = val.trim();
    return trimmed === 'hidden' || trimmed === 'clip';
  };

  const isVisible = (el: Element | null): el is HTMLElement => {
    if (!el || !(el instanceof HTMLElement)) return false;

    let node: HTMLElement | null = el;
    while (node) {
      if (node.hidden) return false;
      if (node.getAttribute('aria-hidden') === 'true') return false;
      const style = window.getComputedStyle(node);
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.visibility === 'collapse' ||
        style.opacity === '0'
      ) {
        return false;
      }

      if (node === el) {
        if (isZeroSizedCss(node, style)) {
          return false;
        }
      } else {
        const overflow = style.overflow;
        const overflowX = style.overflowX || overflow;
        const overflowY = style.overflowY || overflow;
        const zeroW = isZeroDimension(node.style.width, style.width);
        const zeroH = isZeroDimension(node.style.height, style.height);
        if ((zeroW && isClipsOverflow(overflowX)) || (zeroH && isClipsOverflow(overflowY))) {
          return false;
        }
      }

      node = node.parentElement;
    }

    if (hasRealLayoutEngine() && typeof el.getClientRects === 'function') {
      if (el.getClientRects().length === 0) return false;
    }
    return true;
  };

  const normalizeText = (text: string | null | undefined): string =>
    (text ?? '').replace(/\s+/g, ' ').trim();

  const isLoginUrl = (url: string): boolean =>
    /auth\.user\.ameba\.jp|logininput\.do|\/login(?:[/?#]|$)/i.test(url);

  const hasCaptchaGate = (): boolean => {
    const captchaSelectors = [
      'iframe[src*="recaptcha"]',
      'iframe[src*="hcaptcha"]',
      'iframe[src*="turnstile"]',
      '.g-recaptcha',
      '[data-hcaptcha-widget-id]',
      '[data-sitekey]',
      '#captcha',
    ];
    return captchaSelectors.some((sel) => document.querySelector(sel) !== null);
  };

  const setNativeInputValue = (
    el: HTMLInputElement | HTMLTextAreaElement,
    value: string,
    dispatchBlur = true,
  ): void => {
    const proto =
      el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor?.set) {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    if (dispatchBlur) {
      el.dispatchEvent(new Event('blur', { bubbles: true }));
    }
  };

  const findClickableByText = (patterns: string[]): HTMLElement | null => {
    const candidates = Array.from(
      document.querySelectorAll('button, [role="button"], a, input[type="button"], input[type="submit"]'),
    );

    // Prefer exact trimmed text match first
    for (const pattern of patterns) {
      for (const el of candidates) {
        if (!isVisible(el)) continue;
        if ((el as HTMLButtonElement).disabled) continue;
        const label =
          el instanceof HTMLInputElement
            ? normalizeText(el.value)
            : normalizeText(el.textContent);
        if (label === pattern) return el;
      }
    }

    // Fallback to partial includes match
    for (const pattern of patterns) {
      for (const el of candidates) {
        if (!isVisible(el)) continue;
        if ((el as HTMLButtonElement).disabled) continue;
        const label =
          el instanceof HTMLInputElement
            ? normalizeText(el.value)
            : normalizeText(el.textContent);
        if (label.includes(pattern)) return el;
      }
    }

    return null;
  };

  const findSubmitButtonByExactText = (patterns: string[]): HTMLElement | null => {
    // Strictly exclude <a> anchor links and only accept exact trimmed button labels
    const candidates = Array.from(
      document.querySelectorAll('button, input[type="button"], input[type="submit"], [role="button"]'),
    );
    for (const pattern of patterns) {
      for (const el of candidates) {
        if (!isVisible(el)) continue;
        if (el.tagName.toLowerCase() === 'a') continue;
        if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') {
          continue;
        }
        const label =
          el instanceof HTMLInputElement
            ? normalizeText(el.value)
            : normalizeText(el.textContent);
        if (label === pattern) return el;
      }
    }
    return null;
  };

  const dismissPromoTipDialog = (): boolean => {
    const dialogs = Array.from(
      document.querySelectorAll('[role="dialog"], dialog, [class*="modal"], [class*="Modal"], [class*="dialog"], [class*="Dialog"]'),
    );
    for (const dialog of dialogs) {
      if (!isVisible(dialog)) continue;
      const text = normalizeText(dialog.textContent);
      if (
        text.includes('ブログで紹介したい商品がないか確認してみましょう') ||
        text.includes('紹介したい商品がないか確認')
      ) {
        const buttons = Array.from(dialog.querySelectorAll('button, [role="button"]'));
        const okBtn = buttons.find((btn) => {
          if (!isVisible(btn)) return false;
          const label = normalizeText(btn.textContent);
          return label === 'OK' || label === 'ＯＫ' || label === '閉じる';
        });
        if (okBtn instanceof HTMLElement) {
          okBtn.click();
          return true;
        }
      }
    }
    return false;
  };

  const findTitleInput = (): HTMLInputElement | null => {
    const selectors = [
      'input[placeholder*="タイトル"]:not([placeholder*="検索表示"])',
      'input[name="entry_title"]',
      'input[id*="entry_title"]',
    ];
    for (const sel of selectors) {
      for (const el of Array.from(document.querySelectorAll(sel))) {
        if (el instanceof HTMLInputElement && isVisible(el)) {
          return el;
        }
      }
    }
    return null;
  };

  const findBodyIframe = (): HTMLIFrameElement | null => {
    const selectors = [
      'iframe[title*="本文"]',
      'iframe.cke_wysiwyg_frame',
      'iframe[class*="wysiwyg"]',
    ];
    for (const sel of selectors) {
      for (const el of Array.from(document.querySelectorAll(sel))) {
        if (el instanceof HTMLIFrameElement && isVisible(el)) {
          return el;
        }
      }
    }
    return null;
  };

  const findHtmlSourceTextarea = (): HTMLTextAreaElement | null => {
    const preferredSelectors = [
      'textarea.cke_source',
      'textarea[name="entry_text"]',
      'textarea[name*="entry_text"]',
      'textarea[placeholder*="HTML"]',
      'textarea[aria-label*="HTML"]',
      'textarea[aria-label*="本文"]',
      '[class*="html"] textarea',
      '[class*="Html"] textarea',
      '[class*="editor"] textarea',
      '[class*="Editor"] textarea',
      '[data-testid*="editor"] textarea',
      '[id*="editor"] textarea',
    ];
    for (const sel of preferredSelectors) {
      const candidates = Array.from(document.querySelectorAll(sel));
      for (const el of candidates) {
        if (!(el instanceof HTMLTextAreaElement)) continue;
        if (el.closest('.CodeMirror')) continue;
        if (el.getAttribute('aria-hidden') === 'true') continue;
        if (el.readOnly || el.disabled) continue;
        if (!isVisible(el)) continue;
        const style = window.getComputedStyle(el);
        const w = el.style.width.trim() || style.width.trim();
        const h = el.style.height.trim() || style.height.trim();
        if (w === '0px' || h === '0px' || w === '1px' || h === '1px') continue;
        return el;
      }
    }
    return null;
  };

  const findCodeMirrorInstance = (): {
    setValue: (v: string) => void;
    getValue?: () => string;
    save?: () => void;
  } | null => {
    const cmElements = Array.from(document.querySelectorAll('.CodeMirror'));
    for (const el of cmElements) {
      if (!isVisible(el)) continue;
      const cm = (
        el as unknown as {
          CodeMirror?: {
            setValue: (v: string) => void;
            getValue?: () => string;
            save?: () => void;
          };
        }
      ).CodeMirror;
      if (cm && typeof cm.setValue === 'function') {
        return cm;
      }
    }
    return null;
  };

  const getBodyTextLength = (): number => {
    const iframe = findBodyIframe();
    const iframeText = iframe?.contentDocument?.body?.textContent?.trim() ?? '';
    if (iframeText.length > 0) return iframeText.length;

    const textarea = findHtmlSourceTextarea();
    const textareaLen = textarea?.value?.trim().length ?? 0;
    if (textareaLen > 0) return textareaLen;

    const cm = findCodeMirrorInstance();
    const cmLen = cm?.getValue?.()?.trim().length ?? 0;
    return cmLen;
  };

  try {
    // 1. Immediate login & CAPTCHA check (never bypass auth or CAPTCHA)
    const initialUrl = window.location.href;
    if (isLoginUrl(initialUrl)) {
      steps.push({ step: 'auth_check', status: 'failed', detail: 'Redirected to Ameba login page' });
      return {
        ok: false,
        code: 'NOT_LOGGED_IN',
        message: 'Not logged in to Ameba. Please sign in and retry.',
        url: initialUrl,
        warnings,
        steps,
        filled,
      };
    }

    if (hasCaptchaGate()) {
      steps.push({ step: 'auth_check', status: 'failed', detail: 'CAPTCHA detected' });
      return {
        ok: false,
        code: 'CAPTCHA_DETECTED',
        message: 'CAPTCHA verification detected on Ameba page. Manual verification is required.',
        url: initialUrl,
        warnings,
        steps,
        filled,
      };
    }

    // 2. Poll up to editorTimeoutMs for editor hydration
    const startMs = Date.now();
    let titleInput: HTMLInputElement | null = null;
    let editorReady = false;

    while (Date.now() - startMs <= editorTimeoutMs) {
      if (isLoginUrl(window.location.href)) {
        steps.push({ step: 'auth_check', status: 'failed', detail: 'Redirected to Ameba login page' });
        return {
          ok: false,
          code: 'NOT_LOGGED_IN',
          message: 'Redirected to Ameba login page. Please sign in and retry.',
          url: window.location.href,
          warnings,
          steps,
          filled,
        };
      }

      if (hasCaptchaGate()) {
        steps.push({ step: 'auth_check', status: 'failed', detail: 'CAPTCHA detected' });
        return {
          ok: false,
          code: 'CAPTCHA_DETECTED',
          message: 'CAPTCHA verification detected on Ameba page.',
          url: window.location.href,
          warnings,
          steps,
          filled,
        };
      }

      dismissPromoTipDialog();

      titleInput = findTitleInput();
      const hasBodyControl =
        findClickableByText(['HTML表示']) !== null ||
        findBodyIframe() !== null ||
        findHtmlSourceTextarea() !== null ||
        findCodeMirrorInstance() !== null;

      if (titleInput && hasBodyControl) {
        editorReady = true;
        break;
      }

      // If a password input is visible and no title input exists, it's a login screen
      if (!titleInput && document.querySelector('input[type="password"]')) {
        steps.push({ step: 'auth_check', status: 'failed', detail: 'Login form detected' });
        return {
          ok: false,
          code: 'NOT_LOGGED_IN',
          message: 'Ameba login form detected. Please sign in and retry.',
          url: window.location.href,
          warnings,
          steps,
          filled,
        };
      }

      await sleep(150);
    }

    if (!editorReady || !titleInput) {
      steps.push({ step: 'wait_editor', status: 'failed', detail: 'Editor controls did not mount in time' });
      return {
        ok: false,
        code: 'EDITOR_TIMEOUT',
        message: 'Timed out waiting for the Ameba editor to load.',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }

    steps.push({ step: 'wait_editor', status: 'done' });
    dismissPromoTipDialog();

    // 3. Fill Title
    titleInput.focus();
    setNativeInputValue(titleInput, args.title, true);
    filled.title = titleInput.value === args.title;
    steps.push({
      step: 'fill_title',
      status: filled.title ? 'done' : 'warning',
      detail: filled.title ? undefined : 'Title input value did not match expected text',
    });

    // 4. Fill Body HTML (Dual Strategy: HTML表示 preferred, iframe fallback)
    let bodyFilled = false;
    const htmlModeButton = findClickableByText(['HTML表示']);

    if (htmlModeButton) {
      htmlModeButton.click();
      const htmlWaitStart = Date.now();
      let sourceTextarea: HTMLTextAreaElement | null = null;
      let codeMirror = findCodeMirrorInstance();

      while (Date.now() - htmlWaitStart <= 3_000) {
        codeMirror = findCodeMirrorInstance();
        sourceTextarea = findHtmlSourceTextarea();
        if (codeMirror || sourceTextarea) break;
        await sleep(100);
      }

      if (codeMirror) {
        codeMirror.setValue(args.bodyHtml);
        codeMirror.save?.();
        bodyFilled = true;
        filled.bodyMethod = 'html_mode';
      } else if (sourceTextarea) {
        sourceTextarea.focus();
        setNativeInputValue(sourceTextarea, args.bodyHtml, true);
        bodyFilled = sourceTextarea.value.trim().length > 0;
        if (bodyFilled) {
          filled.bodyMethod = 'html_mode';
        }
      }

      if (bodyFilled) {
        await sleep(120);
        const visualModeButton = findClickableByText(['通常表示']);
        if (visualModeButton) {
          visualModeButton.click();
          await sleep(200);
        }
      }
    }

    // Verify body content or run iframe fallback
    let bodyLength = getBodyTextLength();
    if (!bodyFilled || bodyLength === 0) {
      const iframe = findBodyIframe();
      const docBody = iframe?.contentDocument?.body;
      if (docBody) {
        docBody.innerHTML = args.bodyHtml;
        docBody.dispatchEvent(new Event('input', { bubbles: true }));
        docBody.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: ' ' }));
        docBody.dispatchEvent(new Event('change', { bubbles: true }));
        docBody.dispatchEvent(new Event('blur', { bubbles: true }));
        bodyLength = docBody.textContent?.trim().length ?? docBody.innerHTML.trim().length;
        if (bodyLength > 0) {
          bodyFilled = true;
          filled.bodyMethod = 'iframe_fallback';
        }
      }
    }

    filled.bodyTextLength = bodyLength;
    if (!bodyFilled || bodyLength === 0) {
      steps.push({ step: 'fill_body', status: 'failed', detail: 'Could not populate Ameba body editor' });
      return {
        ok: false,
        code: 'BODY_FILL_FAILED',
        message: 'Failed to insert HTML body into the Ameba editor.',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }

    steps.push({
      step: 'fill_body',
      status: 'done',
      detail: filled.bodyMethod,
    });

    // 5. Fill 検索表示タイトル (optional SEO title)
    const trimmedSeoTitle = args.seoTitle.trim();
    if (trimmedSeoTitle) {
      const findSeoInput = (): HTMLInputElement | null => {
        const selectors = [
          'input[placeholder*="検索表示タイトル"]',
          'input[name*="search_title"]',
          'input[name*="seo_title"]',
        ];
        for (const sel of selectors) {
          for (const el of Array.from(document.querySelectorAll(sel))) {
            if (el instanceof HTMLInputElement && isVisible(el)) return el;
          }
        }
        return null;
      };

      let seoInput = findSeoInput();
      if (!seoInput) {
        const seoToggle = findClickableByText(['検索強化サポート', '検索表示タイトル']);
        if (seoToggle) {
          seoToggle.click();
          await sleep(180);
          seoInput = findSeoInput();
        }
      }

      if (seoInput) {
        seoInput.focus();
        setNativeInputValue(seoInput, trimmedSeoTitle, true);
        filled.seoTitle = seoInput.value === trimmedSeoTitle;
        steps.push({ step: 'fill_seo_title', status: 'done' });
      } else {
        warnings.push('Could not locate 検索表示タイトル input; skipped SEO title.');
        steps.push({ step: 'fill_seo_title', status: 'warning', detail: 'SEO title input not found' });
      }
    } else {
      steps.push({ step: 'fill_seo_title', status: 'skipped' });
    }

    // 6. Fill Hashtags (ハッシュタグ, max 10)
    if (args.tags.length > 0) {
      const findTagInput = (): HTMLInputElement | null => {
        const selectors = [
          'input[placeholder*="ハッシュタグ"]',
          'input[aria-label*="ハッシュタグ"]',
          'input[name*="hashtag"]',
        ];
        for (const sel of selectors) {
          for (const el of Array.from(document.querySelectorAll(sel))) {
            if (el instanceof HTMLInputElement && isVisible(el)) return el;
          }
        }
        return null;
      };

      let tagInput = findTagInput();
      if (!tagInput) {
        const revealBtn = findClickableByText([
          'この記事にハッシュタグを設定できます',
          'ハッシュタグを設定',
          'ハッシュタグ',
        ]);
        if (revealBtn) {
          revealBtn.click();
          await sleep(200);
          tagInput = findTagInput();
        }
      }

      if (tagInput) {
        for (const rawTag of args.tags.slice(0, 10)) {
          const cleanTag = rawTag.trim().replace(/^[#＃]+/, '').trim();
          if (!cleanTag) continue;
          tagInput.focus();
          setNativeInputValue(tagInput, cleanTag, false);
          tagInput.dispatchEvent(
            new KeyboardEvent('keydown', {
              key: 'Enter',
              code: 'Enter',
              keyCode: 13,
              which: 13,
              bubbles: true,
              cancelable: true,
            }),
          );
          tagInput.dispatchEvent(
            new KeyboardEvent('keypress', {
              key: 'Enter',
              code: 'Enter',
              keyCode: 13,
              which: 13,
              bubbles: true,
              cancelable: true,
            }),
          );
          tagInput.dispatchEvent(
            new KeyboardEvent('keyup', {
              key: 'Enter',
              code: 'Enter',
              keyCode: 13,
              which: 13,
              bubbles: true,
              cancelable: true,
            }),
          );
          filled.tagsAdded += 1;
          if (tagDelayMs > 0) {
            await sleep(tagDelayMs);
          }
        }
        steps.push({
          step: 'fill_tags',
          status: 'done',
          detail: `${filled.tagsAdded}/${filled.tagsRequested}`,
        });
      } else {
        warnings.push('Could not locate ハッシュタグ input; skipped hashtags.');
        steps.push({ step: 'fill_tags', status: 'warning', detail: 'Hashtag input not found' });
      }
    } else {
      steps.push({ step: 'fill_tags', status: 'skipped' });
    }

    // 7. Execute publishMode action
    if (args.publishMode === 'fill') {
      steps.push({ step: 'submit', status: 'done', detail: 'filled' });
      return {
        ok: true,
        action: 'filled',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }

    if (args.publishMode === 'draft') {
      const draftBtn = findSubmitButtonByExactText(['下書き保存']);
      if (!draftBtn) {
        steps.push({ step: 'submit', status: 'failed', detail: 'Draft button not found' });
        return {
          ok: false,
          code: 'SUBMIT_BUTTON_NOT_FOUND',
          message: 'Article was filled, but the "下書き保存" button could not be found.',
          url: window.location.href,
          warnings,
          steps,
          filled,
        };
      }
      draftBtn.click();
      if (postSubmitDelayMs > 0) {
        await sleep(postSubmitDelayMs);
      }
      if (isLoginUrl(window.location.href)) {
        steps.push({ step: 'submit', status: 'failed', detail: 'Redirected to login after draft click' });
        return {
          ok: false,
          code: 'NOT_LOGGED_IN',
          message: 'Redirected to Ameba login page after clicking "下書き保存". Please sign in and retry.',
          url: window.location.href,
          warnings,
          steps,
          filled,
        };
      }
      if (hasCaptchaGate()) {
        steps.push({ step: 'submit', status: 'failed', detail: 'CAPTCHA required after draft click' });
        return {
          ok: false,
          code: 'CAPTCHA_REQUIRED',
          message: 'CAPTCHA verification required after clicking "下書き保存". Complete it manually in the opened tab.',
          url: window.location.href,
          warnings,
          steps,
          filled,
        };
      }
      steps.push({ step: 'submit', status: 'done', detail: 'draft_saved' });
      return {
        ok: true,
        action: 'draft_saved',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }

    // publishMode === 'publish'
    const publishBtn = findSubmitButtonByExactText(['投稿する', '全員に公開']);
    if (!publishBtn) {
      steps.push({ step: 'submit', status: 'failed', detail: 'Publish button not found' });
      return {
        ok: false,
        code: 'SUBMIT_BUTTON_NOT_FOUND',
        message: 'Article was filled, but the "投稿する" button could not be found.',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }
    publishBtn.click();
    if (postSubmitDelayMs > 0) {
      await sleep(postSubmitDelayMs);
    }
    if (isLoginUrl(window.location.href)) {
      steps.push({ step: 'submit', status: 'failed', detail: 'Redirected to login after publish click' });
      return {
        ok: false,
        code: 'NOT_LOGGED_IN',
        message: 'Redirected to Ameba login page after clicking "投稿する". Please sign in and retry.',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }
    if (hasCaptchaGate()) {
      steps.push({ step: 'submit', status: 'failed', detail: 'CAPTCHA required after publish click' });
      return {
        ok: false,
        code: 'CAPTCHA_REQUIRED',
        message: 'CAPTCHA verification required after clicking "投稿する". Complete it manually in the opened tab.',
        url: window.location.href,
        warnings,
        steps,
        filled,
      };
    }
    steps.push({ step: 'submit', status: 'done', detail: 'published' });
    return {
      ok: true,
      action: 'published',
      url: window.location.href,
      warnings,
      steps,
      filled,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    steps.push({ step: 'unexpected', status: 'failed', detail: message });
    return {
      ok: false,
      code: 'UNEXPECTED_ERROR',
      message,
      url: window.location.href,
      warnings,
      steps,
      filled,
    };
  }
}

export function normalizeAmebaTagsForPublish(tags: string[]): {
  normalized: string[];
  truncatedCount: number;
} {
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const tag of tags) {
    const norm = tag.trim().replace(/^[#＃]+/, '').trim();
    if (!norm) continue;
    const key = norm.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(norm);
    }
  }
  if (cleaned.length > MAX_AMEBA_HASHTAGS) {
    return {
      normalized: cleaned.slice(0, MAX_AMEBA_HASHTAGS),
      truncatedCount: cleaned.length - MAX_AMEBA_HASHTAGS,
    };
  }
  return { normalized: cleaned, truncatedCount: 0 };
}

export function waitForTabComplete(
  tabId: number,
  timeoutMs: number = TAB_LOAD_TIMEOUT_MS,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      globalThis.clearTimeout(timer);
      if (chrome.tabs?.onUpdated?.removeListener) {
        chrome.tabs.onUpdated.removeListener(handleUpdated);
      }
      if (chrome.tabs?.onRemoved?.removeListener) {
        chrome.tabs.onRemoved.removeListener(handleRemoved);
      }
    };

    const handleUpdated = (
      updatedTabId: number,
      changeInfo: chrome.tabs.TabChangeInfo,
    ) => {
      if (updatedTabId === tabId && changeInfo.status === 'complete') {
        if (!settled) {
          settled = true;
          cleanup();
          resolve();
        }
      }
    };

    const handleRemoved = (removedTabId: number) => {
      if (removedTabId === tabId && !settled) {
        settled = true;
        cleanup();
        reject(new Error('Ameba editor tab was closed before finishing load.'));
      }
    };

    const timer = globalThis.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('TAB_LOAD_TIMEOUT'));
      }
    }, timeoutMs);

    chrome.tabs.onUpdated.addListener(handleUpdated);
    if (chrome.tabs.onRemoved?.addListener) {
      chrome.tabs.onRemoved.addListener(handleRemoved);
    }

    // Close the race window if the tab finished loading between tabs.create() and addListener()
    if (typeof chrome.tabs?.get === 'function') {
      void Promise.resolve(chrome.tabs.get(tabId))
        .then((currentTab) => {
          if (currentTab?.status === 'complete' && !settled) {
            settled = true;
            cleanup();
            resolve();
          }
        })
        .catch(() => {
          // Ignore transient get errors and continue waiting on tab events / timeout
        });
    }
  });
}

export interface PublishToAmebaOptions {
  tabLoadTimeoutMs?: number;
  editorTimeoutMs?: number;
  tagDelayMs?: number;
  postSubmitDelayMs?: number;
}

/**
 * Orchestrates opening the Ameba editor tab in the foreground, waiting for page load,
 * injecting the DOM filler, and returning structured results without ever bypassing auth/CAPTCHA.
 */
export async function publishToAmebaTab(
  payload: AmebaPublishPayload,
  options: PublishToAmebaOptions = {},
): Promise<AmebaPublishResult> {
  const { normalized: normalizedTags, truncatedCount } = normalizeAmebaTagsForPublish(payload.tags);
  const preWarnings: string[] = [];
  if (truncatedCount > 0) {
    preWarnings.push(
      `Ameba supports up to ${MAX_AMEBA_HASHTAGS} hashtags; skipped ${truncatedCount} extra tag(s).`,
    );
  }

  let tabId: number | undefined;
  try {
    const tab = await chrome.tabs.create({
      url: AMEBA_EDITOR_URL,
      active: true,
    });

    if (typeof tab?.id !== 'number') {
      return {
        ok: false,
        code: 'UNEXPECTED_ERROR',
        message: 'Failed to create Ameba editor tab.',
        warnings: preWarnings,
        steps: [{ step: 'open_tab', status: 'failed', detail: 'No tab ID returned' }],
      };
    }

    tabId = tab.id;

    if (tab.status !== 'complete') {
      try {
        await waitForTabComplete(tabId, options.tabLoadTimeoutMs ?? TAB_LOAD_TIMEOUT_MS);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const isTimeout = msg === 'TAB_LOAD_TIMEOUT';
        return {
          ok: false,
          code: isTimeout ? 'TAB_LOAD_TIMEOUT' : 'UNEXPECTED_ERROR',
          message: isTimeout
            ? 'Timed out waiting for Ameba editor page to finish loading.'
            : msg,
          tabId,
          warnings: preWarnings,
          steps: [{ step: 'load_tab', status: 'failed', detail: msg }],
        };
      }
    }

    const fillerArgs: AmebaFillerArgs = {
      title: payload.title,
      bodyHtml: payload.bodyHtml,
      seoTitle: payload.seoTitle,
      tags: normalizedTags,
      publishMode: payload.publishMode,
      editorTimeoutMs: options.editorTimeoutMs ?? EDITOR_READY_TIMEOUT_MS,
      tagDelayMs: options.tagDelayMs,
      postSubmitDelayMs: options.postSubmitDelayMs,
    };

    let injectionResults: chrome.scripting.InjectionResult<AmebaPublishResult>[];
    try {
      injectionResults = await chrome.scripting.executeScript({
        target: { tabId },
        func: injectableAmebaEditorFiller,
        args: [fillerArgs],
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      // When an unauthenticated user is redirected from blog.ameba.jp to auth.user.ameba.jp,
      // Chrome blocks script injection on the auth host (not in host_permissions).
      // Detect this cleanly as NOT_LOGGED_IN instead of surfacing a cryptic permission error.
      const likelyAuthRedirect =
        /cannot access|must request permission|host permission|no access/i.test(errMsg);

      return {
        ok: false,
        code: likelyAuthRedirect ? 'NOT_LOGGED_IN' : 'SCRIPT_INJECTION_FAILED',
        message: likelyAuthRedirect
          ? 'Ameba redirected away from the editor (likely sign-in required). Please log in to Ameba in the opened tab and retry.'
          : errMsg,
        tabId,
        warnings: preWarnings,
        steps: [
          {
            step: likelyAuthRedirect ? 'auth_check' : 'inject_script',
            status: 'failed',
            detail: errMsg,
          },
        ],
      };
    }

    const scriptResult = injectionResults?.[0]?.result;
    if (!scriptResult) {
      return {
        ok: false,
        code: 'SCRIPT_INJECTION_FAILED',
        message: 'Ameba editor script did not return a result.',
        tabId,
        warnings: preWarnings,
        steps: [{ step: 'inject_script', status: 'failed', detail: 'Empty script result' }],
      };
    }

    return {
      ...scriptResult,
      tabId,
      warnings: [...preWarnings, ...(scriptResult.warnings ?? [])],
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      code: 'UNEXPECTED_ERROR',
      message,
      tabId,
      warnings: preWarnings,
      steps: [{ step: 'unexpected', status: 'failed', detail: message }],
    };
  }
}
