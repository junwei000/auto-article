/**
 * Deterministic, XSS-safe Markdown -> Ameba Blog clean HTML converter.
 *
 * Security guarantees:
 * - All raw HTML in Markdown input is strictly escaped (no <script>, <iframe>, on* handlers).
 * - Links and images only allow http://, https://, and (for links) mailto: schemes.
 * - Produces clean semantic HTML compatible with Ameba's HTML表示 mode and default blog skins.
 */

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Strips leading '#' / '＃' and outer whitespace from a tag/hashtag.
 */
export function normalizeHashtag(raw: string): string {
  return raw.trim().replace(/^[#＃]+/, '').trim();
}

/**
 * Validates and sanitizes an href/src URL against an allowlist of safe schemes.
 * Rejects javascript:, data:, vbscript:, control-char obfuscation, and invalid URLs.
 */
export function sanitizeLinkUrl(rawUrl: string, allowMailto = true): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject ASCII control chars or whitespace inside scheme/URL used for obfuscation
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return null;
  }

  // Only allow explicit http://, https://, or mailto:
  const lower = trimmed.toLowerCase();
  const isHttp = lower.startsWith('http://') || lower.startsWith('https://');
  const isMailto = allowMailto && lower.startsWith('mailto:');
  if (!isHttp && !isMailto) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    if (allowMailto && parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Renders inline Markdown formatting on raw (unescaped) inline text.
 * Every literal character outside generated safe tags is HTML-escaped.
 */
function renderInline(raw: string): string {
  if (!raw) return '';

  // Placeholder slots protect already-rendered safe HTML tokens from subsequent regex passes.
  const tokens: string[] = [];
  const stash = (html: string): string => {
    const index = tokens.length;
    tokens.push(html);
    return `\u0000TOKEN${index}\u0000`;
  };

  // 1. Extract inline code spans first so contents are purely escaped and never parsed as Markdown
  let work = raw.replace(/`([^`\n]+)`/g, (_match, code: string) => {
    return stash(`<code>${escapeHtml(code)}</code>`);
  });

  // 2. Escape all remaining raw HTML so raw tags (<script>, <iframe>, <img onerror=...>) become inert text
  work = escapeHtml(work);

  // 3. Images: ![alt](url) -> safe <img> if http/https, otherwise plain alt text
  // Allow one level of balanced parentheses inside URLs (e.g. Wikipedia links or alert(1) payloads)
  work = work.replace(
    /!\[([^\]]*)\]\(((?:[^()\s]+|\([^()\s]*\))+)(?:\s+(?:&quot;[^&]*&quot;|&#39;[^&]*&#39;))?\)/g,
    (_match, alt: string, urlEscaped: string) => {
      const unescapedUrl = urlEscaped
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      const safeUrl = sanitizeLinkUrl(unescapedUrl, false);
      if (!safeUrl) {
        return alt;
      }
      return stash(
        `<img src="${escapeHtml(safeUrl)}" alt="${alt}" style="max-width:100%;height:auto;">`,
      );
    },
  );

  // 4. Links: [label](url) -> safe <a href="..." target="_blank" rel="noopener noreferrer">
  work = work.replace(
    /\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)(?:\s+(?:&quot;[^&]*&quot;|&#39;[^&]*&#39;))?\)/g,
    (_match, label: string, urlEscaped: string) => {
      const unescapedUrl = urlEscaped
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      const safeUrl = sanitizeLinkUrl(unescapedUrl, true);
      const formattedLabel = applyTextEmphasis(label);
      if (!safeUrl) {
        return formattedLabel;
      }
      return stash(
        `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${formattedLabel}</a>`,
      );
    },
  );

  // 5. Apply emphasis (bold, strikethrough, italic) on remaining escaped text
  work = applyTextEmphasis(work);

  // 6. Restore stashed HTML tokens (iterate to handle nested stashes if any)
  let restored = work;
  for (let pass = 0; pass < 3; pass += 1) {
    // eslint-disable-next-line no-control-regex
    const next = restored.replace(/\u0000TOKEN(\d+)\u0000/g, (_m, idx: string) => {
      return tokens[Number(idx)] ?? '';
    });
    if (next === restored) break;
    restored = next;
  }

  return restored;
}

function applyTextEmphasis(escapedText: string): string {
  let out = escapedText;
  // Bold: **text** or __text__
  out = out.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^\w])__([^_\n]+?)__(?!\w)/g, '$1<strong>$2</strong>');
  // Strikethrough: ~~text~~
  out = out.replace(/~~([^~\n]+?)~~/g, '<s>$1</s>');
  // Italic: *text* or _text_ (avoiding snake_case words)
  out = out.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
  out = out.replace(/(^|[^\w])_([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>');
  return out;
}

type TableAlignment = 'left' | 'center' | 'right';

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i += 1;
    } else if (trimmed[i] === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseTableDelimiter(line: string): TableAlignment[] | null {
  if (!line.includes('|') && !line.includes('-')) return null;
  const cells = splitTableRow(line);
  if (cells.length === 0) return null;

  const alignments: TableAlignment[] = [];
  for (const cell of cells) {
    if (!/^:?-{3,}:?$/.test(cell)) {
      return null;
    }
    if (cell.startsWith(':') && cell.endsWith(':')) {
      alignments.push('center');
    } else if (cell.endsWith(':')) {
      alignments.push('right');
    } else {
      alignments.push('left');
    }
  }
  return alignments;
}

function isHorizontalRule(line: string): boolean {
  return /^\s*(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})\s*$/.test(line);
}

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index];
  if (line === undefined) return true;
  if (!line.trim()) return true;
  if (/^\s*(`{3,}|~{3,})/.test(line)) return true;
  if (/^\s{0,3}#{1,6}\s+/.test(line)) return true;
  if (isHorizontalRule(line)) return true;
  if (/^\s{0,3}>\s?/.test(line)) return true;
  if (/^\s{0,3}[-*+]\s+/.test(line)) return true;
  if (/^\s{0,3}\d+\.\s+/.test(line)) return true;
  if (
    line.includes('|') &&
    index + 1 < lines.length &&
    parseTableDelimiter(lines[index + 1]) !== null
  ) {
    return true;
  }
  return false;
}

function renderParagraphLines(paragraphLines: string[]): string {
  const rendered = paragraphLines
    .map((line) => renderInline(line.replace(/ {2}$/, '').trim()))
    .join('<br>');
  return `<p>${rendered}</p>`;
}

/**
 * Converts Markdown (GFM subset) to clean, XSS-safe HTML tailored for Ameba Blog's HTML表示 editor.
 */
export function markdownToAmebaHtml(markdown: string): string {
  const normalized = markdown.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return '';

  const lines = normalized.split('\n');
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // 1. Fenced code block (``` or ~~~)
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fenceMatch) {
      const fenceChar = fenceMatch[1][0];
      const fenceLen = fenceMatch[1].length;
      const closeRegex = new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`);
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !closeRegex.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        i += 1; // consume closing fence
      }
      blocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // 2. Headings (# / ## -> h2, ### -> h3, ####+ -> h4)
    const headingMatch = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const tag = level <= 2 ? 'h2' : level === 3 ? 'h3' : 'h4';
      blocks.push(`<${tag}>${renderInline(headingMatch[2])}</${tag}>`);
      i += 1;
      continue;
    }

    // 3. Horizontal rule
    if (isHorizontalRule(line)) {
      blocks.push('<hr>');
      i += 1;
      continue;
    }

    // 4. GFM Table
    if (line.includes('|') && i + 1 < lines.length) {
      const alignments = parseTableDelimiter(lines[i + 1]);
      if (alignments !== null) {
        const headerCells = splitTableRow(line);
        const colCount = Math.max(headerCells.length, alignments.length);
        i += 2;

        const bodyRows: string[][] = [];
        while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
          bodyRows.push(splitTableRow(lines[i]));
          i += 1;
        }

        const thHtml = Array.from({ length: colCount }, (_, colIdx) => {
          const align = alignments[colIdx] ?? 'left';
          const text = headerCells[colIdx] ?? '';
          return `<th style="border:1px solid #d1d5db;padding:8px 12px;background:#f8fafc;text-align:${align};">${renderInline(text)}</th>`;
        }).join('');

        const tbodyRowsHtml = bodyRows
          .map((row) => {
            const tds = Array.from({ length: colCount }, (_, colIdx) => {
              const align = alignments[colIdx] ?? 'left';
              const text = row[colIdx] ?? '';
              return `<td style="border:1px solid #d1d5db;padding:8px 12px;text-align:${align};">${renderInline(text)}</td>`;
            }).join('');
            return `<tr>${tds}</tr>`;
          })
          .join('');

        blocks.push(
          `<table style="border-collapse:collapse;width:100%;margin:16px 0;"><thead><tr>${thHtml}</tr></thead><tbody>${tbodyRowsHtml}</tbody></table>`,
        );
        continue;
      }
    }

    // 5. Blockquote (> ...)
    if (/^\s{0,3}>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
        i += 1;
      }
      // Group blockquote lines into paragraphs split on empty lines
      const quoteParagraphs: string[] = [];
      let currentQuotePara: string[] = [];
      for (const qLine of quoteLines) {
        if (!qLine.trim()) {
          if (currentQuotePara.length > 0) {
            quoteParagraphs.push(renderParagraphLines(currentQuotePara));
            currentQuotePara = [];
          }
        } else {
          currentQuotePara.push(qLine);
        }
      }
      if (currentQuotePara.length > 0) {
        quoteParagraphs.push(renderParagraphLines(currentQuotePara));
      }
      blocks.push(`<blockquote>${quoteParagraphs.join('')}</blockquote>`);
      continue;
    }

    // 6. Unordered list (- / * / +)
    if (/^\s{0,3}[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s{0,3}[-*+]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s{0,3}[-*+]\s+/, '');
        items.push(`<li>${renderInline(itemText)}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // 7. Ordered list (1. / 2. ...)
    if (/^\s{0,3}\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s{0,3}\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s{0,3}\d+\.\s+/, '');
        items.push(`<li>${renderInline(itemText)}</li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // 8. Paragraph (collect consecutive non-block lines)
    const paraLines: string[] = [line];
    i += 1;
    while (i < lines.length && !isBlockStart(lines, i)) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push(renderParagraphLines(paraLines));
  }

  return blocks.join('\n');
}
