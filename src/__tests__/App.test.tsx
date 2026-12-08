import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('Auto Article multi-platform workspace UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('maintains completely independent state across Dev.to, Medium, and Substack', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={10} />);

    const titleInput = () => screen.getByLabelText(/文章标题/i) as HTMLInputElement;
    const bodyInput = () => screen.getByLabelText(/Markdown 正文/i) as HTMLTextAreaElement;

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
    render(<App publishStepDelayMs={10} />);

    const titleInput = screen.getByLabelText(/文章标题/i);
    const bodyInput = screen.getByLabelText(/Markdown 正文/i);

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
    expect(within(preview).getByRole('heading', { level: 1, name: 'GFM Preview Article' })).toBeInTheDocument();
    expect(within(preview).getByRole('heading', { level: 2, name: 'Architecture Overview' })).toBeInTheDocument();
    expect(within(preview).getByText('bold text').tagName).toBe('STRONG');
    expect(within(preview).getByRole('link', { name: 'Dev.to' })).toHaveAttribute('href', 'https://dev.to/');
    expect(within(preview).getByText('Item One')).toBeInTheDocument();
    expect(within(preview).getByText('const score = 100;')).toBeInTheDocument();
    expect(within(preview).getByRole('table')).toBeInTheDocument();
    expect(within(preview).getByText('High')).toBeInTheDocument();
    expect(preview.querySelector('script')).toBeNull();
  });

  it('extracts leading # H1 title from body and imports .md frontmatter cleanly', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={10} />);

    const titleInput = screen.getByLabelText(/文章标题/i) as HTMLInputElement;
    const bodyInput = screen.getByLabelText(/Markdown 正文/i) as HTMLTextAreaElement;

    fireEvent.change(bodyInput, {
      target: { value: '# Extracted SEO Title\n\nBody paragraph after H1.' },
    });

    const extractBtn = screen.getByRole('button', { name: /从正文 # 标题提取/i });
    await user.click(extractBtn);

    expect(titleInput.value).toBe('Extracted SEO Title');
    expect(bodyInput.value).toBe('Body paragraph after H1.');

    // Import .md with frontmatter on Medium
    await user.click(screen.getByTestId('platform-card-medium'));
    const fileInput = screen.getByLabelText('选择 Markdown 文件导入') as HTMLInputElement;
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
      expect((screen.getByLabelText(/文章标题/i) as HTMLInputElement).value).toBe(
        'Imported Medium Post',
      );
    });
    expect((screen.getByLabelText(/Markdown 正文/i) as HTMLTextAreaElement).value).toBe(
      '## Section 1\n\nImported body.',
    );
  });

  it('persists drafts to storage and restores them after remount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App publishStepDelayMs={10} />);

    await user.type(screen.getByLabelText(/文章标题/i), 'Saved Across Reload');
    await user.type(screen.getByLabelText(/Markdown 正文/i), 'Saved markdown content');

    await waitFor(() => {
      expect(screen.getByText('草稿已自动保存')).toBeInTheDocument();
    });

    unmount();

    render(<App publishStepDelayMs={10} />);

    await waitFor(() => {
      expect((screen.getByLabelText(/文章标题/i) as HTMLInputElement).value).toBe(
        'Saved Across Reload',
      );
    });
    expect((screen.getByLabelText(/Markdown 正文/i) as HTMLTextAreaElement).value).toBe(
      'Saved markdown content',
    );
  });

  it('shows validation warnings, handles enable/disable toggles, and runs the One-Click Publish UI simulation', async () => {
    const user = userEvent.setup();
    render(<App publishStepDelayMs={15} />);

    // Fill sample articles across all 3 platforms
    await user.click(screen.getByRole('button', { name: /填入示例/i }));
    expect(screen.getByRole('button', { name: '一键发布 (3)' })).toBeInTheDocument();

    // Expand Dev.to SEO settings and add a 5th tag + invalid canonical URL to trigger warnings
    await user.click(screen.getByRole('button', { name: /SEO 与发布参数/i }));
    const tagInput = screen.getByLabelText('添加标签');
    await user.type(tagInput, 'extra-tag{Enter}');
    expect(screen.getByText('Dev.to 标签超出上限（5/4）')).toBeInTheDocument();
    expect(screen.getByText(/5\/4\s*·\s*超出平台上限/)).toBeInTheDocument();

    const canonicalInput = screen.getByLabelText(/Canonical URL/i);
    await user.clear(canonicalInput);
    await user.type(canonicalInput, 'not-a-valid-url');
    expect(screen.getByText(/Dev\.to Canonical URL 需以 http:\/\/ 或 https:\/\/ 开头/i)).toBeInTheDocument();

    // Disable Substack via sidebar toggle (active platform should remain Dev.to)
    const substackToggle = screen.getByRole('switch', { name: '停用 Substack' });
    await user.click(substackToggle);
    expect(screen.getByRole('heading', { level: 1, name: 'Dev.to' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '一键发布 (2)' })).toBeInTheDocument();

    // Clear Medium body so Medium becomes incomplete ('缺少正文')
    await user.click(screen.getByTestId('platform-card-medium'));
    fireEvent.change(screen.getByLabelText(/Markdown 正文/i), { target: { value: '' } });
    expect(screen.getByRole('button', { name: '一键发布 (1)' })).toBeInTheDocument();

    // Open One-Click Publish modal
    await user.click(screen.getByRole('button', { name: '一键发布 (1)' }));
    const dialog = screen.getByRole('dialog');

    // Explicit UI-only notice banner
    expect(
      within(dialog).getByText(/当前为 UI 预览阶段，暂未接入真实平台发布逻辑/),
    ).toBeInTheDocument();

    // Medium flagged incomplete with jump button; Substack marked skipped
    const mediumRow = within(dialog).getByTestId('publish-row-medium');
    expect(within(mediumRow).getByText('缺少正文')).toBeInTheDocument();
    expect(within(mediumRow).getByRole('button', { name: /去补充/i })).toBeInTheDocument();

    const substackRow = within(dialog).getByTestId('publish-row-substack');
    expect(within(substackRow).getByText('已停用（跳过）')).toBeInTheDocument();

    // Run UI-only simulation for Dev.to
    await user.click(within(dialog).getByRole('button', { name: /开始一键发布（UI 演示）/i }));

    await waitFor(
      () => {
        expect(within(dialog).getByTestId('publish-demo-complete')).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    expect(within(dialog).getByText(/模拟发布完成（UI 演示）/)).toBeInTheDocument();

    // Reset demo
    await user.click(within(dialog).getByRole('button', { name: /重置演示/i }));
    expect(within(dialog).queryByTestId('publish-demo-complete')).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: /开始一键发布（UI 演示）/i }),
    ).toBeEnabled();
  });
});
