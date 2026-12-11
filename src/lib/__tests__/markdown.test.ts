import { describe, expect, it } from 'vitest';
import {
  applyMarkdownFormat,
  extractLeadingH1,
  getTextMetrics,
  parseMarkdownFile,
} from '../markdown';

describe('parseMarkdownFile', () => {
  it('parses YAML frontmatter with inline tags and snake_case keys', () => {
    const raw = `---
title: "TypeScript SEO Guide"
subtitle: 'Practical multi-platform publishing'
tags: [typescript, seo, webdev]
canonical_url: https://example.dev/ts-seo
cover_image: https://example.dev/cover.png
series: SEO Basics
---

## Introduction

Hello **world**.`;

    const result = parseMarkdownFile(raw);
    expect(result.frontmatter).toEqual({
      title: 'TypeScript SEO Guide',
      subtitle: 'Practical multi-platform publishing',
      tags: ['typescript', 'seo', 'webdev'],
      canonicalUrl: 'https://example.dev/ts-seo',
      coverImageUrl: 'https://example.dev/cover.png',
      series: 'SEO Basics',
    });
    expect(result.body).toBe('## Introduction\n\nHello **world**.');
  });

  it('parses YAML list tags and camelCase keys', () => {
    const raw = `---
title: Substack Issue #5
tags:
  - SEO 实战
  - 内容增长
canonicalUrl: https://example.com/issue-5
coverImage: https://example.com/img.jpg
---
Body content here.`;

    const result = parseMarkdownFile(raw);
    expect(result.frontmatter.title).toBe('Substack Issue #5');
    expect(result.frontmatter.tags).toEqual(['SEO 实战', '内容增长']);
    expect(result.frontmatter.canonicalUrl).toBe('https://example.com/issue-5');
    expect(result.frontmatter.coverImageUrl).toBe('https://example.com/img.jpg');
    expect(result.body).toBe('Body content here.');
  });

  it('parses Ameba seo_title / seoTitle / search_title and hashtags frontmatter keys', () => {
    const rawInline = `---
title: Ameba SEO Post
seo_title: "Ameba Search Display Title"
hashtags: [#アメブロ, #SEO対策, ブログ運営]
---

## Section`;

    const parsedInline = parseMarkdownFile(rawInline);
    expect(parsedInline.frontmatter.title).toBe('Ameba SEO Post');
    expect(parsedInline.frontmatter.seoTitle).toBe('Ameba Search Display Title');
    expect(parsedInline.frontmatter.tags).toEqual(['アメブロ', 'SEO対策', 'ブログ運営']);

    const rawList = `---
search_title: Search Title Alias
hashtags:
  - #Markdown
  - ＃アメブロ
---
Content`;

    const parsedList = parseMarkdownFile(rawList);
    expect(parsedList.frontmatter.seoTitle).toBe('Search Title Alias');
    expect(parsedList.frontmatter.tags).toEqual(['Markdown', 'アメブロ']);
  });

  it('returns empty frontmatter when none is present', () => {
    const raw = '# Plain Heading\n\nJust markdown.';
    const result = parseMarkdownFile(raw);
    expect(result.frontmatter).toEqual({});
    expect(result.body).toBe(raw);
  });
});

describe('extractLeadingH1', () => {
  it('extracts a leading H1 line and strips it from the body', () => {
    const body = '\n# My Great SEO Article\n\nFirst paragraph here.\n\n## Next section';
    const result = extractLeadingH1(body);
    expect(result).toEqual({
      heading: 'My Great SEO Article',
      strippedBody: 'First paragraph here.\n\n## Next section',
    });
  });

  it('returns null for H2 headings or regular paragraphs', () => {
    expect(extractLeadingH1('## Subheading\n\nBody')).toBeNull();
    expect(extractLeadingH1('Regular paragraph\n# Later heading')).toBeNull();
    expect(extractLeadingH1('')).toBeNull();
  });
});

describe('getTextMetrics', () => {
  it('counts bilingual Chinese and English words accurately', () => {
    const metrics = getTextMetrics('Hello world 你好世界 2026');
    expect(metrics.words).toBe(7); // Hello, world, 2026 (3) + 你好世界 (4)
    expect(metrics.characters).toBeGreaterThan(0);
    expect(metrics.readingMinutes).toBe(1);
  });

  it('counts Russian Cyrillic words accurately', () => {
    const metrics = getTextMetrics('Привет, мир! Это SEO-статья 2026 года.');
    expect(metrics.words).toBe(6); // Привет, мир, Это, SEO-статья, 2026, года
    expect(metrics.readingMinutes).toBe(1);
  });

  it('counts Japanese Kanji, Kana, and Latin words accurately', () => {
    const metrics = getTextMetrics('TypeScriptでSEO記事を書く');
    expect(metrics.words).toBe(8); // TypeScript (1) + で (1) + SEO (1) + 記事を書く (5)
    expect(metrics.readingMinutes).toBe(1);
  });

  it('counts Korean Hangul space-delimited words accurately', () => {
    const metrics = getTextMetrics('다중 플랫폼 SEO 마크다운 워크플로우 2026');
    expect(metrics.words).toBe(6);
    expect(metrics.readingMinutes).toBe(1);
  });

  it('returns zeroes for empty input', () => {
    expect(getTextMetrics('   \n  ')).toEqual({
      words: 0,
      characters: 0,
      readingMinutes: 0,
    });
  });
});

describe('applyMarkdownFormat', () => {
  it('wraps selected text with bold markers', () => {
    const res = applyMarkdownFormat('hello world', 6, 11, 'bold');
    expect(res.nextValue).toBe('hello **world**');
    expect(res.nextSelectionStart).toBe(8);
    expect(res.nextSelectionEnd).toBe(13);
  });

  it('inserts a code block cleanly using default or localized placeholder', () => {
    const res = applyMarkdownFormat('Intro', 5, 5, 'codeBlock');
    expect(res.nextValue).toContain('```ts\n// Enter code here\n```');

    const localized = applyMarkdownFormat('Intro', 5, 5, 'codeBlock', {
      h2: 'Заголовок',
      h3: 'Подзаголовок',
      bold: 'жирный',
      italic: 'курсив',
      inlineCode: 'code',
      linkText: 'ссылка',
      codeBlock: '// Введите код',
      quote: 'цитата',
      bulletList: 'пункт',
    });
    expect(localized.nextValue).toContain('```ts\n// Введите код\n```');
  });
});
