import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AMEBA_EDITOR_URL } from '../../data/platforms';
import {
  injectableAmebaEditorFiller,
  normalizeAmebaTagsForPublish,
  publishToAmebaTab,
} from '../ameba-publisher';

function setWindowHref(url: string) {
  window.history.replaceState({}, '', '/');
  Object.defineProperty(window, 'location', {
    value: new URL(url),
    configurable: true,
    writable: true,
  });
}

describe('injectableAmebaEditorFiller (DOM automation)', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    document.body.innerHTML = '';
    setWindowHref(AMEBA_EDITOR_URL);
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      value: originalLocation,
      configurable: true,
      writable: true,
    });
    vi.restoreAllMocks();
  });

  function mountStandardAmebaDom(options?: { withPromoDialog?: boolean; withIframe?: boolean }) {
    const promoHtml = options?.withPromoDialog
      ? `<div role="dialog" id="promo-dialog">
           <p>ブログで紹介したい商品がないか確認してみましょう</p>
           <button type="button" id="promo-ok">OK</button>
         </div>`
      : '';

    document.body.innerHTML = `
      ${promoHtml}
      <input type="text" name="entry_title" placeholder="タイトルを入力してください" />
      <div class="editor-controls">
        <button type="button" id="btn-html-mode">HTML表示</button>
        <button type="button" id="btn-visual-mode">通常表示</button>
      </div>
      <div id="editor-body-slot">
        ${options?.withIframe ? '<iframe title="本文エディタ" class="cke_wysiwyg_frame"></iframe>' : ''}
      </div>
      <input type="text" placeholder="検索表示タイトルを入力" />
      <div id="hashtag-area">
        <button type="button" id="reveal-hashtags">この記事にハッシュタグを設定できます</button>
      </div>
      <div class="footer-actions">
        <button type="button" id="btn-draft">下書き保存</button>
        <button type="button" id="btn-publish">投稿する</button>
      </div>
    `;

    // Wire promo dialog dismissal
    const promoOk = document.getElementById('promo-ok');
    promoOk?.addEventListener('click', () => {
      document.getElementById('promo-dialog')?.remove();
    });

    // Wire HTML表示 -> mount textarea -> 通常表示 sync
    const htmlBtn = document.getElementById('btn-html-mode');
    const visualBtn = document.getElementById('btn-visual-mode');
    const slot = document.getElementById('editor-body-slot')!;
    let syncedHtml = '';

    htmlBtn?.addEventListener('click', () => {
      if (!document.querySelector('textarea.cke_source')) {
        const ta = document.createElement('textarea');
        ta.className = 'cke_source';
        ta.name = 'entry_text';
        slot.appendChild(ta);
      }
    });

    visualBtn?.addEventListener('click', () => {
      const ta = document.querySelector('textarea.cke_source') as HTMLTextAreaElement | null;
      if (ta) {
        syncedHtml = ta.value;
      }
    });

    // Wire hashtag reveal button -> mount hashtag input
    const enteredTags: string[] = [];
    const revealBtn = document.getElementById('reveal-hashtags');
    revealBtn?.addEventListener('click', () => {
      const area = document.getElementById('hashtag-area')!;
      if (!area.querySelector('input')) {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'ハッシュタグを入力';
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' && input.value.trim()) {
            enteredTags.push(input.value.trim());
            input.value = '';
          }
        });
        area.appendChild(input);
      }
    });

    const draftClicked = vi.fn();
    const publishClicked = vi.fn();
    document.getElementById('btn-draft')?.addEventListener('click', draftClicked);
    document.getElementById('btn-publish')?.addEventListener('click', publishClicked);

    return {
      getSyncedHtml: () => syncedHtml,
      enteredTags,
      draftClicked,
      publishClicked,
    };
  }

  it('fills title, HTML body, SEO title, hashtags, dismisses promo dialog, and respects "fill" mode', async () => {
    const harness = mountStandardAmebaDom({ withPromoDialog: true });

    const result = await injectableAmebaEditorFiller({
      title: 'テスト記事タイトル',
      bodyHtml: '<h2>見出し</h2><p>本文テキスト</p>',
      seoTitle: 'SEO検索表示タイトル',
      tags: ['#アメブロ', 'SEO対策'],
      publishMode: 'fill',
      editorTimeoutMs: 1000,
      tagDelayMs: 0,
      postSubmitDelayMs: 0,
    });

    expect(result.ok).toBe(true);
    expect(result.action).toBe('filled');
    expect(result.warnings).toEqual([]);
    expect(result.filled?.title).toBe(true);
    expect(result.filled?.bodyMethod).toBe('html_mode');
    expect(result.filled?.seoTitle).toBe(true);
    expect(result.filled?.tagsAdded).toBe(2);

    // Promo dialog dismissed
    expect(document.getElementById('promo-dialog')).toBeNull();
    // Values filled into inputs
    expect((document.querySelector('input[name="entry_title"]') as HTMLInputElement).value).toBe(
      'テスト記事タイトル',
    );
    expect(
      (document.querySelector('input[placeholder*="検索表示タイトル"]') as HTMLInputElement).value,
    ).toBe('SEO検索表示タイトル');
    expect(harness.getSyncedHtml()).toBe('<h2>見出し</h2><p>本文テキスト</p>');
    expect(harness.enteredTags).toEqual(['アメブロ', 'SEO対策']);
    // Fill mode does NOT click draft or publish
    expect(harness.draftClicked).not.toHaveBeenCalled();
    expect(harness.publishClicked).not.toHaveBeenCalled();
  });

  it('clicks 下書き保存 in "draft" mode and 投稿する in "publish" mode', async () => {
    const draftHarness = mountStandardAmebaDom();
    const draftRes = await injectableAmebaEditorFiller({
      title: 'Draft Title',
      bodyHtml: '<p>Draft body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 1000,
      tagDelayMs: 0,
      postSubmitDelayMs: 0,
    });
    expect(draftRes.ok).toBe(true);
    expect(draftRes.action).toBe('draft_saved');
    expect(draftHarness.draftClicked).toHaveBeenCalledTimes(1);
    expect(draftHarness.publishClicked).not.toHaveBeenCalled();

    const publishHarness = mountStandardAmebaDom();
    const publishRes = await injectableAmebaEditorFiller({
      title: 'Publish Title',
      bodyHtml: '<p>Publish body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'publish',
      editorTimeoutMs: 1000,
      tagDelayMs: 0,
      postSubmitDelayMs: 0,
    });
    expect(publishRes.ok).toBe(true);
    expect(publishRes.action).toBe('published');
    expect(publishHarness.publishClicked).toHaveBeenCalledTimes(1);
    expect(publishHarness.draftClicked).not.toHaveBeenCalled();
  });

  it('falls back to visual WYSIWYG iframe when HTML表示 source textarea is unavailable', async () => {
    document.body.innerHTML = `
      <input type="text" placeholder="タイトルを入力してください" />
      <iframe title="本文エディタ" class="cke_wysiwyg_frame"></iframe>
      <button type="button">下書き保存</button>
    `;

    const iframe = document.querySelector('iframe') as HTMLIFrameElement;
    const iframeDoc = document.implementation.createHTMLDocument('editor');
    Object.defineProperty(iframe, 'contentDocument', {
      value: iframeDoc,
      configurable: true,
    });

    const res = await injectableAmebaEditorFiller({
      title: 'Fallback Title',
      bodyHtml: '<h2>Fallback Heading</h2><p>Fallback paragraph</p>',
      seoTitle: 'Missing SEO Field',
      tags: ['MissingTagField'],
      publishMode: 'draft',
      editorTimeoutMs: 1000,
      tagDelayMs: 0,
      postSubmitDelayMs: 0,
    });

    expect(res.ok).toBe(true);
    expect(res.action).toBe('draft_saved');
    expect(res.filled?.bodyMethod).toBe('iframe_fallback');
    expect(iframeDoc.body.innerHTML).toBe('<h2>Fallback Heading</h2><p>Fallback paragraph</p>');
    // Non-fatal warnings recorded for missing optional fields
    expect(res.warnings.length).toBe(2);
  });

  it('immediately returns NOT_LOGGED_IN when redirected to Ameba auth/login URL', async () => {
    setWindowHref('https://auth.user.ameba.jp/signin?redirect=editor');

    const res = await injectableAmebaEditorFiller({
      title: 'Should Not Fill',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 300,
    });

    expect(res.ok).toBe(false);
    expect(res.code).toBe('NOT_LOGGED_IN');
  });

  it('immediately returns CAPTCHA_DETECTED when CAPTCHA widget is present', async () => {
    document.body.innerHTML = `<div class="g-recaptcha" data-sitekey="abc"></div>`;

    const res = await injectableAmebaEditorFiller({
      title: 'Should Not Fill',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 300,
    });

    expect(res.ok).toBe(false);
    expect(res.code).toBe('CAPTCHA_DETECTED');
  });

  it('ignores inputs inside hidden/display:none ancestors and never fills .CodeMirror or unrelated textareas', async () => {
    document.body.innerHTML = `
      <div style="display: none">
        <input type="text" name="entry_title" placeholder="タイトルを入力してください" id="hidden-title" />
        <textarea class="cke_source" id="hidden-source"></textarea>
      </div>
      <div hidden>
        <input type="text" name="entry_title" placeholder="タイトルを入力してください" id="attr-hidden-title" />
      </div>
      <input type="text" name="entry_title" placeholder="タイトルを入力してください" id="visible-title" />
      <div class="CodeMirror">
        <textarea id="cm-hidden-ta"></textarea>
      </div>
      <textarea id="unrelated-feedback-ta" placeholder="ご意見"></textarea>
      <iframe title="本文エディタ" class="cke_wysiwyg_frame"></iframe>
    `;

    const iframe = document.querySelector('iframe') as HTMLIFrameElement;
    const iframeDoc = document.implementation.createHTMLDocument('editor');
    Object.defineProperty(iframe, 'contentDocument', {
      value: iframeDoc,
      configurable: true,
    });

    const res = await injectableAmebaEditorFiller({
      title: 'Visible Only Title',
      bodyHtml: '<p>Safe body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'fill',
      editorTimeoutMs: 500,
      tagDelayMs: 0,
      postSubmitDelayMs: 0,
    });

    expect(res.ok).toBe(true);
    expect(res.filled?.bodyMethod).toBe('iframe_fallback');
    expect((document.getElementById('hidden-title') as HTMLInputElement).value).toBe('');
    expect((document.getElementById('attr-hidden-title') as HTMLInputElement).value).toBe('');
    expect((document.getElementById('visible-title') as HTMLInputElement).value).toBe(
      'Visible Only Title',
    );
    expect((document.getElementById('hidden-source') as HTMLTextAreaElement).value).toBe('');
    expect((document.getElementById('cm-hidden-ta') as HTMLTextAreaElement).value).toBe('');
    expect((document.getElementById('unrelated-feedback-ta') as HTMLTextAreaElement).value).toBe('');
    expect(iframeDoc.body.innerHTML).toBe('<p>Safe body</p>');
  });

  it('allows visible buttons inside 0px-height overflow:visible ancestors while rejecting 0px-height overflow:hidden ancestors', async () => {
    document.body.innerHTML = `
      <input type="text" name="entry_title" placeholder="タイトルを入力してください" />
      <iframe title="本文エディタ" class="cke_wysiwyg_frame"></iframe>
      <div style="height: 0px; overflow: hidden;">
        <button type="button" id="clipped-draft">下書き保存</button>
      </div>
      <div style="height: 0px; overflow: visible;">
        <button type="button" id="floating-draft" style="position: fixed; bottom: 0;">下書き保存</button>
      </div>
    `;
    const iframe = document.querySelector('iframe') as HTMLIFrameElement;
    const iframeDoc = document.implementation.createHTMLDocument('editor');
    Object.defineProperty(iframe, 'contentDocument', { value: iframeDoc, configurable: true });

    const clippedClicked = vi.fn();
    const floatingClicked = vi.fn();
    document.getElementById('clipped-draft')?.addEventListener('click', clippedClicked);
    document.getElementById('floating-draft')?.addEventListener('click', floatingClicked);

    const okRes = await injectableAmebaEditorFiller({
      title: 'Floating Bar Test',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 500,
      postSubmitDelayMs: 0,
    });

    expect(okRes.ok).toBe(true);
    expect(okRes.action).toBe('draft_saved');
    expect(clippedClicked).not.toHaveBeenCalled();
    expect(floatingClicked).toHaveBeenCalledTimes(1);

    // When only the overflow:hidden 0px-height ancestor exists, the button is treated as hidden
    document.getElementById('floating-draft')?.parentElement?.remove();
    const hiddenRes = await injectableAmebaEditorFiller({
      title: 'Clipped Only Test',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 500,
      postSubmitDelayMs: 0,
    });

    expect(hiddenRes.ok).toBe(false);
    expect(hiddenRes.code).toBe('SUBMIT_BUTTON_NOT_FOUND');
    expect(clippedClicked).not.toHaveBeenCalled();
  });

  it('does not click anchor links or partial-text buttons as draft/publish submit controls', async () => {
    document.body.innerHTML = `
      <input type="text" name="entry_title" placeholder="タイトルを入力してください" />
      <iframe title="本文エディタ" class="cke_wysiwyg_frame"></iframe>
      <a href="/help" id="help-link">下書き保存</a>
      <button type="button" id="partial-btn">下書き保存について</button>
    `;
    const iframe = document.querySelector('iframe') as HTMLIFrameElement;
    const iframeDoc = document.implementation.createHTMLDocument('editor');
    Object.defineProperty(iframe, 'contentDocument', { value: iframeDoc, configurable: true });

    const helpClicked = vi.fn();
    const partialClicked = vi.fn();
    document.getElementById('help-link')?.addEventListener('click', helpClicked);
    document.getElementById('partial-btn')?.addEventListener('click', partialClicked);

    const res = await injectableAmebaEditorFiller({
      title: 'Strict Submit Test',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 500,
      postSubmitDelayMs: 0,
    });

    expect(res.ok).toBe(false);
    expect(res.code).toBe('SUBMIT_BUTTON_NOT_FOUND');
    expect(helpClicked).not.toHaveBeenCalled();
    expect(partialClicked).not.toHaveBeenCalled();
  });

  it('re-checks login redirect and CAPTCHA after clicking draft or publish', async () => {
    // Case 1: Login redirect triggered on draft click
    mountStandardAmebaDom();
    document.getElementById('btn-draft')?.addEventListener('click', () => {
      setWindowHref('https://auth.user.ameba.jp/signin?from=draft');
    });

    const loginRes = await injectableAmebaEditorFiller({
      title: 'Post-submit auth',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
      editorTimeoutMs: 500,
      postSubmitDelayMs: 0,
    });
    expect(loginRes.ok).toBe(false);
    expect(loginRes.code).toBe('NOT_LOGGED_IN');

    // Case 2: CAPTCHA triggered on publish click
    setWindowHref(AMEBA_EDITOR_URL);
    mountStandardAmebaDom();
    document.getElementById('btn-publish')?.addEventListener('click', () => {
      const captcha = document.createElement('div');
      captcha.className = 'g-recaptcha';
      document.body.appendChild(captcha);
    });

    const captchaRes = await injectableAmebaEditorFiller({
      title: 'Post-submit captcha',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'publish',
      editorTimeoutMs: 500,
      postSubmitDelayMs: 0,
    });
    expect(captchaRes.ok).toBe(false);
    expect(captchaRes.code).toBe('CAPTCHA_REQUIRED');
  });
});

describe('publishToAmebaTab (service worker orchestration)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('opens Ameba editor in foreground tab, waits for load complete, cleans up listener, and executes script', async () => {
    let onUpdatedListener:
      | ((tabId: number, changeInfo: chrome.tabs.TabChangeInfo) => void)
      | null = null;
    const removeUpdatedListener = vi.fn();
    const removeRemovedListener = vi.fn();

    const tabsCreate = vi.fn(async () => ({ id: 77, status: 'loading' }));
    const executeScript = vi.fn(async () => [
      {
        result: {
          ok: true,
          action: 'draft_saved',
          warnings: [],
          steps: [{ step: 'submit', status: 'done' }],
          filled: {
            title: true,
            bodyMethod: 'html_mode',
            bodyTextLength: 42,
            seoTitle: true,
            tagsAdded: 10,
            tagsRequested: 10,
          },
        },
      },
    ]);

    vi.stubGlobal('chrome', {
      tabs: {
        create: tabsCreate,
        onUpdated: {
          addListener: vi.fn((fn) => {
            onUpdatedListener = fn;
          }),
          removeListener: removeUpdatedListener,
        },
        onRemoved: {
          addListener: vi.fn(),
          removeListener: removeRemovedListener,
        },
      },
      scripting: {
        executeScript,
      },
    });

    const tags12 = Array.from({ length: 12 }, (_, idx) => `#tag${idx + 1}`);
    const promise = publishToAmebaTab(
      {
        title: 'Test Title',
        bodyHtml: '<p>Body</p>',
        seoTitle: 'SEO Title',
        tags: tags12,
        publishMode: 'draft',
      },
      { tabLoadTimeoutMs: 2000 },
    );

    // Wait a tick for listener registration, then simulate tab load complete
    await vi.waitFor(() => {
      expect(onUpdatedListener).not.toBeNull();
    });
    onUpdatedListener!(77, { status: 'complete' });

    const res = await promise;
    expect(tabsCreate).toHaveBeenCalledWith({
      url: AMEBA_EDITOR_URL,
      active: true,
    });
    expect(removeUpdatedListener).toHaveBeenCalledTimes(1);
    expect(removeRemovedListener).toHaveBeenCalledTimes(1);
    expect(executeScript).toHaveBeenCalledTimes(1);
    expect(res.ok).toBe(true);
    expect(res.action).toBe('draft_saved');
    expect(res.tabId).toBe(77);
    // Truncated 12 -> 10 tags with a warning
    expect(res.warnings.some((w) => w.includes('skipped 2 extra'))).toBe(true);
  });

  it('maps host-permission injection failure on auth redirect to NOT_LOGGED_IN cleanly', async () => {
    vi.stubGlobal('chrome', {
      tabs: {
        create: vi.fn(async () => ({ id: 91, status: 'complete' })),
      },
      scripting: {
        executeScript: vi.fn(async () => {
          throw new Error(
            'Cannot access contents of url "https://auth.user.ameba.jp/". Extension manifest must request permission to access the respective host.',
          );
        }),
      },
    });

    const res = await publishToAmebaTab({
      title: 'Test',
      bodyHtml: '<p>Body</p>',
      seoTitle: '',
      tags: [],
      publishMode: 'draft',
    });

    expect(res.ok).toBe(false);
    expect(res.code).toBe('NOT_LOGGED_IN');
    expect(res.tabId).toBe(91);
  });

  it('returns TAB_LOAD_TIMEOUT and cleans up listeners when tab never finishes loading', async () => {
    const removeUpdatedListener = vi.fn();

    vi.stubGlobal('chrome', {
      tabs: {
        create: vi.fn(async () => ({ id: 55, status: 'loading' })),
        onUpdated: {
          addListener: vi.fn(),
          removeListener: removeUpdatedListener,
        },
        onRemoved: {
          addListener: vi.fn(),
          removeListener: vi.fn(),
        },
      },
      scripting: {
        executeScript: vi.fn(),
      },
    });

    const res = await publishToAmebaTab(
      {
        title: 'Slow Tab',
        bodyHtml: '<p>Body</p>',
        seoTitle: '',
        tags: [],
        publishMode: 'fill',
      },
      { tabLoadTimeoutMs: 30 },
    );

    expect(res.ok).toBe(false);
    expect(res.code).toBe('TAB_LOAD_TIMEOUT');
    expect(res.tabId).toBe(55);
    expect(removeUpdatedListener).toHaveBeenCalledTimes(1);
  });

  it('resolves immediately via chrome.tabs.get when tab finishes loading before onUpdated listener registers', async () => {
    const removeUpdatedListener = vi.fn();
    const removeRemovedListener = vi.fn();
    const tabsGet = vi.fn(async () => ({ id: 88, status: 'complete' }));
    const executeScript = vi.fn(async () => [
      {
        result: {
          ok: true,
          action: 'filled',
          warnings: [],
          steps: [{ step: 'submit', status: 'done' }],
        },
      },
    ]);

    vi.stubGlobal('chrome', {
      tabs: {
        create: vi.fn(async () => ({ id: 88, status: 'loading' })),
        get: tabsGet,
        onUpdated: {
          addListener: vi.fn(),
          removeListener: removeUpdatedListener,
        },
        onRemoved: {
          addListener: vi.fn(),
          removeListener: removeRemovedListener,
        },
      },
      scripting: {
        executeScript,
      },
    });

    const res = await publishToAmebaTab(
      {
        title: 'Fast Tab',
        bodyHtml: '<p>Body</p>',
        seoTitle: '',
        tags: [],
        publishMode: 'fill',
      },
      { tabLoadTimeoutMs: 5000 },
    );

    expect(tabsGet).toHaveBeenCalledWith(88);
    expect(removeUpdatedListener).toHaveBeenCalledTimes(1);
    expect(removeRemovedListener).toHaveBeenCalledTimes(1);
    expect(executeScript).toHaveBeenCalledTimes(1);
    expect(res.ok).toBe(true);
    expect(res.action).toBe('filled');
    expect(res.tabId).toBe(88);
  });

  it('normalizes, deduplicates, and caps hashtags at 10', () => {
    const { normalized, truncatedCount } = normalizeAmebaTagsForPublish([
      '#Tag1',
      'tag1',
      '＃Tag2',
      'Tag3',
      'Tag4',
      'Tag5',
      'Tag6',
      'Tag7',
      'Tag8',
      'Tag9',
      'Tag10',
      'Tag11',
    ]);
    expect(normalized).toHaveLength(10);
    expect(normalized[0]).toBe('Tag1');
    expect(normalized[1]).toBe('Tag2');
    expect(truncatedCount).toBe(1);
  });
});
