import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { LOCALE_META, translate, type Locale } from '../i18n';

describe('Auto Article multi-platform workspace UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('maintains completely independent state across Dev.to, Medium, and Substack', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={10} initialLocale="en" />);

    const titleInput = () => screen.getByLabelText(/Article Title/i) as HTMLInputElement;
    const bodyInput = () => screen.getByLabelText(/Markdown body/i) as HTMLTextAreaElement;

    // Edit Dev.to
    await user.type(titleInput(), 'Dev.to Exclusive Title');
    await user.type(bodyInput(), 'Dev.to **exclusive** body');

    // Switch to Medium via sidebar card
    await user.click(screen.getByTestId('platform-card-medium'));
    expect(titleInput().value).toBe('');
    expect(bodyInput().value).toBe('');

    await user.type(titleInput(), 'Medium Exclusive Title');
    await user.type(bodyInput(), 'Medium insight paragraph');

    // Switch to Substack via sidebar card
    await user.click(screen.getByTestId('platform-card-substack'));
    expect(titleInput().value).toBe('');
    expect(bodyInput().value).toBe('');

    await user.type(titleInput(), 'Substack Newsletter Title');
    await user.type(bodyInput(), 'Substack reader note');

    // Verify Dev.to and Medium remained untouched
    await user.click(screen.getByTestId('platform-card-devto'));
    expect(titleInput().value).toBe('Dev.to Exclusive Title');
    expect(bodyInput().value).toBe('Dev.to **exclusive** body');

    await user.click(screen.getByTestId('platform-card-medium'));
    expect(titleInput().value).toBe('Medium Exclusive Title');
    expect(bodyInput().value).toBe('Medium insight paragraph');
  });

  it('renders GFM Markdown live preview safely without raw HTML injection', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={10} initialLocale="en" />);

    const titleInput = screen.getByLabelText(/Article Title/i);
    const bodyInput = screen.getByLabelText(/Markdown body/i);

    await user.type(titleInput, 'GFM Preview Article');

    const markdown = [
      '## Architecture Overview',
      '',
      'Use **bold text** and [Dev.to](https://dev.to/) safely.',
      '',
      '- Item One',
      '- Item Two',
      '',
      '```ts',
      'const score = 100;',
      '```',
      '',
      '| Metric | Value |',
      '| --- | --- |',
      '| SEO | High |',
      '',
      '<script>window.__xss = true;</script>',
    ].join('\n');

    fireEvent.change(bodyInput, { target: { value: markdown } });

    const preview = screen.getByTestId('markdown-preview');
    expect(
      within(preview).getByRole('heading', { level: 1, name: 'GFM Preview Article' }),
    ).toBeInTheDocument();
    expect(
      within(preview).getByRole('heading', { level: 2, name: 'Architecture Overview' }),
    ).toBeInTheDocument();
    expect(within(preview).getByText('bold text').tagName).toBe('STRONG');
    expect(within(preview).getByRole('link', { name: 'Dev.to' })).toHaveAttribute(
      'href',
      'https://dev.to/',
    );
    expect(within(preview).getByText('Item One')).toBeInTheDocument();
    expect(within(preview).getByText('const score = 100;')).toBeInTheDocument();
    expect(within(preview).getByRole('table')).toBeInTheDocument();
    expect(within(preview).getByText('High')).toBeInTheDocument();
    expect(preview.querySelector('script')).toBeNull();
  });

  it('extracts leading # H1 title from body and imports .md frontmatter cleanly', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={10} initialLocale="en" />);

    const titleInput = screen.getByLabelText(/Article Title/i) as HTMLInputElement;
    const bodyInput = screen.getByLabelText(/Markdown body/i) as HTMLTextAreaElement;

    fireEvent.change(bodyInput, {
      target: { value: '# Extracted SEO Title\n\nBody paragraph after H1.' },
    });

    const extractBtn = screen.getByRole('button', { name: /Extract from # H1/i });
    await user.click(extractBtn);

    expect(titleInput.value).toBe('Extracted SEO Title');
    expect(bodyInput.value).toBe('Body paragraph after H1.');

    // Import .md with frontmatter on Medium
    await user.click(screen.getByTestId('platform-card-medium'));
    const fileInput = screen.getByLabelText('Choose a Markdown file to import') as HTMLInputElement;
    const mdContent = `---
title: Imported Medium Post
subtitle: Imported Subtitle
tags: [SEO, Writing]
canonical_url: https://example.dev/imported
---

## Section 1

Imported body.`;

    const file = new File([mdContent], 'article.md', { type: 'text/markdown' });
    Object.defineProperty(file, 'text', {
      value: async () => mdContent,
    });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect((screen.getByLabelText(/Article Title/i) as HTMLInputElement).value).toBe(
        'Imported Medium Post',
      );
    });
    expect((screen.getByLabelText(/Markdown body/i) as HTMLTextAreaElement).value).toBe(
      '## Section 1\n\nImported body.',
    );
  });

  it('persists drafts and selected language across remount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App publishStepDelayMs={10} />);

    // Switch language to Japanese via header switcher
    const switcher = screen.getByTestId('language-switcher');
    await user.selectOptions(switcher, 'ja');
    expect(document.documentElement.lang).toBe('ja');
    expect(document.title).toBe(translate('ja', 'app.pageTitle'));

    await user.type(screen.getByLabelText(/記事タイトル/i), 'Saved Across Reload');
    await user.type(screen.getByLabelText(/Markdown本文/i), 'Saved markdown content');

    await waitFor(() => {
      expect(screen.getByText('自動保存済み')).toBeInTheDocument();
    });

    unmount();

    // Remount without initialLocale: should restore Japanese locale and saved draft
    render(<App publishStepDelayMs={10} />);

    expect((screen.getByTestId('language-switcher') as HTMLSelectElement).value).toBe('ja');
    expect(document.documentElement.lang).toBe('ja');

    await waitFor(() => {
      expect((screen.getByLabelText(/記事タイトル/i) as HTMLInputElement).value).toBe(
        'Saved Across Reload',
      );
    });
    expect((screen.getByLabelText(/Markdown本文/i) as HTMLTextAreaElement).value).toBe(
      'Saved markdown content',
    );
  });

  it('shows validation warnings, handles enable/disable toggles, and runs the One-Click Publish UI simulation', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={15} initialLocale="en" />);

    // Fill sample articles across all 3 platforms
    await user.click(screen.getByRole('button', { name: /Load Samples/i }));
    expect(screen.getByRole('button', { name: 'Publish All (3)' })).toBeInTheDocument();

    // Expand Dev.to SEO settings and add a 5th tag + invalid canonical URL to trigger warnings
    await user.click(screen.getByRole('button', { name: /SEO & Publishing Settings/i }));
    const tagInput = screen.getByLabelText('Add tags');
    await user.type(tagInput, 'extra-tag{Enter}');
    expect(screen.getByText('Dev.to exceeds the tag limit (5/4)')).toBeInTheDocument();
    expect(screen.getByText(/5\/4\s*·\s*Exceeds platform limit/)).toBeInTheDocument();

    const canonicalInput = screen.getByLabelText(/Canonical URL/i);
    await user.clear(canonicalInput);
    await user.type(canonicalInput, 'not-a-valid-url');
    expect(
      screen.getByText(/Dev\.to Canonical URL must start with http:\/\/ or https:\/\//i),
    ).toBeInTheDocument();

    // Disable Substack via sidebar toggle (active platform should remain Dev.to)
    const substackToggle = screen.getByRole('switch', { name: 'Disable Substack' });
    await user.click(substackToggle);
    expect(screen.getByRole('heading', { level: 1, name: 'Dev.to' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Publish All (2)' })).toBeInTheDocument();

    // Clear Medium body so Medium becomes incomplete ('Missing body')
    await user.click(screen.getByTestId('platform-card-medium'));
    fireEvent.change(screen.getByLabelText(/Markdown body/i), { target: { value: '' } });
    expect(screen.getByRole('button', { name: 'Publish All (1)' })).toBeInTheDocument();

    // Open One-Click Publish modal
    await user.click(screen.getByRole('button', { name: 'Publish All (1)' }));
    const dialog = screen.getByRole('dialog');

    // Explicit UI-only notice banner
    expect(
      within(dialog).getByText(/UI-only preview mode: real platform publishing is not yet connected/),
    ).toBeInTheDocument();

    // Medium flagged incomplete with jump button; Substack marked skipped
    const mediumRow = within(dialog).getByTestId('publish-row-medium');
    expect(within(mediumRow).getByText('Missing body')).toBeInTheDocument();
    expect(within(mediumRow).getByRole('button', { name: /Fix now/i })).toBeInTheDocument();

    const substackRow = within(dialog).getByTestId('publish-row-substack');
    expect(within(substackRow).getByText('Disabled (skipped)')).toBeInTheDocument();

    // Run UI-only simulation for Dev.to
    await user.click(within(dialog).getByRole('button', { name: /Start Simulation/i }));

    await waitFor(
      () => {
        expect(within(dialog).getByTestId('publish-demo-complete')).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    expect(within(dialog).getByText(/Simulated complete \(UI demo\)/)).toBeInTheDocument();

    // Reset demo
    await user.click(within(dialog).getByRole('button', { name: /Reset Demo/i }));
    expect(within(dialog).queryByTestId('publish-demo-complete')).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /Start Simulation/i })).toBeEnabled();
  });

  it('switches cleanly across all 5 languages across Header, Sidebar, Editor, Settings, Validation, and Publish Modal with zero leftover Chinese', async () => {
    const user = userEvent.setup();
    const { container } = render(<App publishStepDelayMs={10} initialLocale="zh" />);

    // Expand SEO settings panel so its fields are also rendered in DOM
    await user.click(screen.getByRole('button', { name: /SEO 与发布参数/i }));

    // Helper to remove the language switcher's own native option text ("简体中文") before checking for leftover CJK
    const getVisibleUiTextExcludingSwitcher = () => {
      const clone = container.cloneNode(true) as HTMLElement;
      clone.querySelector('[data-testid="language-switcher"]')?.remove();
      return clone.textContent ?? '';
    };

    const nonZhLocales: Locale[] = ['en', 'ru', 'ja', 'ko'];
    for (const targetLocale of nonZhLocales) {
      await user.selectOptions(screen.getByTestId('language-switcher'), targetLocale);

      // Verify document lang & title sync
      expect(document.documentElement.lang).toBe(LOCALE_META[targetLocale].htmlLang);
      expect(document.title).toBe(translate(targetLocale, 'app.pageTitle'));

      // Verify Header, Sidebar, Editor, Settings, Validation all updated
      expect(screen.getByText(translate(targetLocale, 'app.prototypeBadge'))).toBeInTheDocument();
      expect(
        screen.getByText(translate(targetLocale, 'sidebar.preflightHeading')),
      ).toBeInTheDocument();
      expect(screen.getByText(translate(targetLocale, 'editor.importMd'))).toBeInTheDocument();
      expect(screen.getByText(translate(targetLocale, 'settings.heading'))).toBeInTheDocument();
      expect(
        screen.getByText(translate(targetLocale, 'validation.empty', { platform: 'Dev.to' })),
      ).toBeInTheDocument();

      // Open publish modal and verify its localized strings
      await user.click(
        screen.getByRole('button', {
          name: translate(targetLocale, 'header.publishAll', { count: 0 }),
        }),
      );
      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByText(translate(targetLocale, 'publishModal.title'))).toBeInTheDocument();
      expect(
        within(dialog).getByText(translate(targetLocale, 'publishModal.uiOnlyNotice')),
      ).toBeInTheDocument();

      // For en/ru/ko, assert ZERO Chinese characters anywhere in the entire rendered DOM
      if (targetLocale !== 'ja') {
        const uiText = getVisibleUiTextExcludingSwitcher();
        expect(
          /[\u4E00-\u9FFF]/.test(uiText),
          `Leftover CJK characters detected in "${targetLocale}" UI`,
        ).toBe(false);
      }

      // Close modal
      await user.click(
        within(dialog).getByRole('button', { name: translate(targetLocale, 'publishModal.close') }),
      );
    }

    // Load localized samples in Russian and verify Cyrillic sample content appears
    await user.selectOptions(screen.getByTestId('language-switcher'), 'ru');
    await user.click(
      screen.getByRole('button', { name: translate('ru', 'header.loadSamples') }),
    );
    expect((screen.getByLabelText(/Заголовок для Dev\.to/i) as HTMLInputElement).value).toMatch(
      /[А-Яа-яЁё]/,
    );
  });
});
