export interface ParsedFrontmatter {
  title?: string;
  subtitle?: string;
  seoTitle?: string;
  tags?: string[];
  canonicalUrl?: string;
  coverImageUrl?: string;
  series?: string;
}

export interface ParsedMarkdownFile {
  frontmatter: ParsedFrontmatter;
  body: string;
}

function unquoteYamlString(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseInlineTags(value: string): string[] {
  const trimmed = value.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return trimmed
      .slice(1, -1)
      .split(',')
      .map((item) => unquoteYamlString(item))
      .filter(Boolean);
  }
  if (!trimmed) return [];
  return trimmed
    .split(',')
    .map((item) => unquoteYamlString(item))
    .filter(Boolean);
}

/**
 * Parses an optional leading YAML frontmatter block (`--- ... ---`) from a Markdown file.
 * Supports `title`, `subtitle`, `tags` (inline array, comma-separated, or YAML list),
 * `canonical_url` / `canonicalUrl`, `cover_image` / `coverImage` / `cover_image_url`, and `series`.
 */
export function parseMarkdownFile(raw: string): ParsedMarkdownFile {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n+|$)/);

  if (!match) {
    return {
      frontmatter: {},
      body: normalized.trimStart(),
    };
  }

  const yamlBlock = match[1];
  const body = normalized.slice(match[0].length).replace(/^\n+/, '');
  const frontmatter: ParsedFrontmatter = {};
  const lines = yamlBlock.split('\n');

  let collectingTagsList: 'tags' | 'hashtags' | null = null;
  const collectedTags: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    if (collectingTagsList) {
      const listMatch = line.match(/^\s*-\s+(.+)$/);
      if (listMatch) {
        const rawTag = unquoteYamlString(listMatch[1]);
        const tag =
          collectingTagsList === 'hashtags' ? rawTag.replace(/^[#＃]+/, '').trim() : rawTag;
        if (tag) collectedTags.push(tag);
        continue;
      }
      collectingTagsList = null;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kvMatch) continue;

    const key = kvMatch[1].toLowerCase();
    const rawValue = kvMatch[2].trim();

    if (key === 'title') {
      const val = unquoteYamlString(rawValue);
      if (val) frontmatter.title = val;
    } else if (key === 'subtitle' || key === 'description') {
      const val = unquoteYamlString(rawValue);
      if (val && !frontmatter.subtitle) frontmatter.subtitle = val;
    } else if (key === 'seo_title' || key === 'seotitle' || key === 'search_title') {
      const val = unquoteYamlString(rawValue);
      if (val) frontmatter.seoTitle = val;
    } else if (key === 'tags' || key === 'hashtags') {
      if (!rawValue) {
        collectingTagsList = key;
      } else {
        const tags = parseInlineTags(rawValue)
          .map((item) => (key === 'hashtags' ? item.replace(/^[#＃]+/, '').trim() : item))
          .filter(Boolean);
        if (tags.length > 0 && (!frontmatter.tags || key === 'tags')) {
          frontmatter.tags = tags;
        }
      }
    } else if (key === 'canonical_url' || key === 'canonicalurl') {
      const val = unquoteYamlString(rawValue);
      if (val) frontmatter.canonicalUrl = val;
    } else if (key === 'cover_image' || key === 'coverimage' || key === 'cover_image_url') {
      const val = unquoteYamlString(rawValue);
      if (val) frontmatter.coverImageUrl = val;
    } else if (key === 'series') {
      const val = unquoteYamlString(rawValue);
      if (val) frontmatter.series = val;
    }
  }

  if (collectedTags.length > 0 && !frontmatter.tags) {
    frontmatter.tags = collectedTags;
  }

  return { frontmatter, body };
}

export interface LeadingH1Result {
  heading: string;
  strippedBody: string;
}

/**
 * Checks whether the first non-empty line of a Markdown body is an H1 (`# Heading`).
 * Returns the extracted heading text and the remaining body with that heading removed.
 */
export function extractLeadingH1(body: string): LeadingH1Result | null {
  const normalized = body.replace(/\r\n/g, '\n');
  const match = normalized.match(/^\s*#\s+([^\n#][^\n]*?)\s*(?:\n+([\s\S]*))?$/);
  if (!match) return null;

  const heading = match[1].replace(/\s+#+\s*$/, '').trim();
  if (!heading) return null;

  return {
    heading,
    strippedBody: (match[2] ?? '').replace(/^\n+/, ''),
  };
}

export interface TextMetrics {
  words: number;
  characters: number;
  readingMinutes: number;
}

/**
 * Computes word count across Latin, Cyrillic (Russian), Hangul (Korean),
 * and CJK ideographs / Japanese Kana, plus character count and reading time.
 */
export function getTextMetrics(markdown: string): TextMetrics {
  const trimmed = markdown.trim();
  if (!trimmed) {
    return { words: 0, characters: 0, readingMinutes: 0 };
  }

  // Chinese ideographs and Japanese Kana are not space-delimited, so count each character
  const cjkRegex = /[\u4E00-\u9FFF\u3400-\u4DBF\u3040-\u30FF\u31F0-\u31FF\uFF66-\uFF9F]/g;
  const cjkMatches = trimmed.match(cjkRegex);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  // Space-delimited scripts: Latin (incl. accented), Cyrillic (Russian), Hangul (Korean), digits
  const withoutCjk = trimmed.replace(cjkRegex, ' ');
  const spacedWordMatches = withoutCjk.match(
    /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Hangul}0-9]+(?:['’-][\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Hangul}0-9]+)*/gu,
  );
  const spacedWordCount = spacedWordMatches ? spacedWordMatches.length : 0;

  const words = cjkCount + spacedWordCount;
  const characters = trimmed.length;
  // Blend ~220 wpm for space-delimited languages (EN/RU/KO) and ~320 chars/min for CJK/Kana (ZH/JA)
  const minutesFloat = spacedWordCount / 220 + cjkCount / 320;
  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(minutesFloat)) : 0;

  return {
    words,
    characters,
    readingMinutes,
  };
}

export type MarkdownFormatAction =
  | 'h2'
  | 'h3'
  | 'bold'
  | 'italic'
  | 'link'
  | 'inlineCode'
  | 'codeBlock'
  | 'quote'
  | 'bulletList'
  | 'hr';

export interface FormatResult {
  nextValue: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
}

function wrapInline(
  text: string,
  start: number,
  end: number,
  prefix: string,
  suffix: string,
  placeholder: string,
): FormatResult {
  const selected = text.slice(start, end) || placeholder;
  const before = text.slice(0, start);
  const after = text.slice(end);
  const nextValue = `${before}${prefix}${selected}${suffix}${after}`;
  const nextSelectionStart = start + prefix.length;
  const nextSelectionEnd = nextSelectionStart + selected.length;
  return { nextValue, nextSelectionStart, nextSelectionEnd };
}

function prefixLine(
  text: string,
  start: number,
  end: number,
  prefix: string,
  placeholder: string,
): FormatResult {
  const before = text.slice(0, start);
  const selected = text.slice(start, end) || placeholder;
  const after = text.slice(end);
  const needsLeadingNewline = before.length > 0 && !before.endsWith('\n');
  const lead = needsLeadingNewline ? '\n' : '';
  const formattedLines = selected
    .split('\n')
    .map((line) => `${prefix}${line}`)
    .join('\n');
  const nextValue = `${before}${lead}${formattedLines}${after}`;
  const nextSelectionStart = before.length + lead.length + prefix.length;
  const nextSelectionEnd = before.length + lead.length + formattedLines.length;
  return { nextValue, nextSelectionStart, nextSelectionEnd };
}

export interface MarkdownFormatPlaceholders {
  h2: string;
  h3: string;
  bold: string;
  italic: string;
  inlineCode: string;
  linkText: string;
  codeBlock: string;
  quote: string;
  bulletList: string;
}

const DEFAULT_FORMAT_PLACEHOLDERS: MarkdownFormatPlaceholders = {
  h2: 'Section heading',
  h3: 'Subsection heading',
  bold: 'bold text',
  italic: 'italic text',
  inlineCode: 'code',
  linkText: 'link text',
  codeBlock: '// Enter code here',
  quote: 'Quoted text',
  bulletList: 'List item',
};

export function applyMarkdownFormat(
  text: string,
  start: number,
  end: number,
  action: MarkdownFormatAction,
  placeholders: MarkdownFormatPlaceholders = DEFAULT_FORMAT_PLACEHOLDERS,
): FormatResult {
  switch (action) {
    case 'h2':
      return prefixLine(text, start, end, '## ', placeholders.h2);
    case 'h3':
      return prefixLine(text, start, end, '### ', placeholders.h3);
    case 'bold':
      return wrapInline(text, start, end, '**', '**', placeholders.bold);
    case 'italic':
      return wrapInline(text, start, end, '*', '*', placeholders.italic);
    case 'inlineCode':
      return wrapInline(text, start, end, '`', '`', placeholders.inlineCode);
    case 'link': {
      const selected = text.slice(start, end) || placeholders.linkText;
      const before = text.slice(0, start);
      const after = text.slice(end);
      const urlPlaceholder = 'https://';
      const inserted = `[${selected}](${urlPlaceholder})`;
      const nextValue = `${before}${inserted}${after}`;
      const urlStart = before.length + selected.length + 3;
      return {
        nextValue,
        nextSelectionStart: urlStart,
        nextSelectionEnd: urlStart + urlPlaceholder.length,
      };
    }
    case 'codeBlock': {
      const selected = text.slice(start, end) || placeholders.codeBlock;
      const before = text.slice(0, start);
      const after = text.slice(end);
      const lead = before.length > 0 && !before.endsWith('\n') ? '\n\n' : '';
      const trail = after.length > 0 && !after.startsWith('\n') ? '\n\n' : '';
      const block = `\`\`\`ts\n${selected}\n\`\`\``;
      const nextValue = `${before}${lead}${block}${trail}${after}`;
      const codeStart = before.length + lead.length + 6;
      return {
        nextValue,
        nextSelectionStart: codeStart,
        nextSelectionEnd: codeStart + selected.length,
      };
    }
    case 'quote':
      return prefixLine(text, start, end, '> ', placeholders.quote);
    case 'bulletList':
      return prefixLine(text, start, end, '- ', placeholders.bulletList);
    case 'hr': {
      const before = text.slice(0, start);
      const after = text.slice(end);
      const lead = before.length > 0 && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
      const trail = after.startsWith('\n') ? '\n' : '\n\n';
      const nextValue = `${before}${lead}---${trail}${after}`;
      const cursor = before.length + lead.length + 3 + trail.length;
      return {
        nextValue,
        nextSelectionStart: cursor,
        nextSelectionEnd: cursor,
      };
    }
  }
}
