import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  markdownToAmebaHtml,
  normalizeHashtag,
  sanitizeLinkUrl,
} from '../ameba-html';

describe('markdownToAmebaHtml', () => {
  it('maps heading hierarchy cleanly (# and ## -> h2, ### -> h3, #### -> h4)', () => {
    const md = [
      '# Main Heading',
      '',
      '## Second Heading',
      '',
      '### Third Heading',
      '',
      '#### Fourth Heading',
    ].join('\n');

    const html = markdownToAmebaHtml(md);
    expect(html).toContain('<h2>Main Heading</h2>');
    expect(html).toContain('<h2>Second Heading</h2>');
    expect(html).toContain('<h3>Third Heading</h3>');
    expect(html).toContain('<h4>Fourth Heading</h4>');
    expect(html).not.toContain('<h1>');
  });

  it('preserves trailing # in headings like ## C# while trimming CommonMark closing hashes', () => {
    const md = ['## C#', '', '## Title ##', '', '## C# ###', '', '### F#'].join('\n');
    const html = markdownToAmebaHtml(md);
    expect(html).toBe('<h2>C#</h2>\n<h2>Title</h2>\n<h2>C#</h2>\n<h3>F#</h3>');
  });

  it('converts paragraphs, soft line breaks, and inline emphasis without breaking snake_case', () => {
    const md = [
      'Line one with **bold**, *italic*, ~~strike~~, and `const x = 1`.',
      'Line two mentions canonical_url_slug safely.',
    ].join('\n');

    const html = markdownToAmebaHtml(md);
    expect(html).toBe(
      '<p>Line one with <strong>bold</strong>, <em>italic</em>, <s>strike</s>, and <code>const x = 1</code>.<br>Line two mentions canonical_url_slug safely.</p>',
    );
  });

  it('converts lists, blockquotes, horizontal rules, and HTML-escaped fenced code blocks', () => {
    const md = [
      '- First item',
      '- Second **item**',
      '',
      '1. Step one',
      '2. Step two',
      '',
      '> Quoted line 1',
      '> Quoted line 2',
      '',
      '---',
      '',
      '```html',
      '<div class="demo">& "quoted"</div>',
      '```',
    ].join('\n');

    const html = markdownToAmebaHtml(md);
    expect(html).toContain('<ul><li>First item</li><li>Second <strong>item</strong></li></ul>');
    expect(html).toContain('<ol><li>Step one</li><li>Step two</li></ol>');
    expect(html).toContain('<blockquote><p>Quoted line 1<br>Quoted line 2</p></blockquote>');
    expect(html).toContain('<hr>');
    expect(html).toContain(
      '<pre><code>&lt;div class=&quot;demo&quot;&gt;&amp; &quot;quoted&quot;&lt;/div&gt;</code></pre>',
    );
  });

  it('converts GFM tables with clean inline border and alignment styles', () => {
    const md = [
      '| Platform | Limit | Mode |',
      '| :--- | :---: | ---: |',
      '| Ameba | 10 | **Draft** |',
    ].join('\n');

    const html = markdownToAmebaHtml(md);
    expect(html).toContain('<table style="border-collapse:collapse;width:100%;margin:16px 0;">');
    expect(html).toContain('<thead><tr>');
    expect(html).toContain('text-align:left;">Platform</th>');
    expect(html).toContain('text-align:center;">Limit</th>');
    expect(html).toContain('text-align:right;">Mode</th>');
    expect(html).toContain('<tbody><tr>');
    expect(html).toContain('text-align:right;"><strong>Draft</strong></td>');
  });

  it('allows safe http(s) and mailto links with target="_blank" rel="noopener noreferrer"', () => {
    const md =
      'Visit [Ameba](https://www.ameba.jp/home) or [Email](mailto:hello@example.com).';
    const html = markdownToAmebaHtml(md);
    expect(html).toContain(
      '<a href="https://www.ameba.jp/home" target="_blank" rel="noopener noreferrer">Ameba</a>',
    );
    expect(html).toContain(
      '<a href="mailto:hello@example.com" target="_blank" rel="noopener noreferrer">Email</a>',
    );
  });

  it('strictly blocks XSS vectors, raw HTML tags, inline event handlers, and unsafe link schemes', () => {
    const malicious = [
      '<script>alert("xss")</script>',
      '',
      '<iframe src="https://evil.example/embed"></iframe>',
      '',
      '<img src=x onerror=alert(1)>',
      '',
      '<a href="https://ok.example" onclick="steal()">raw</a>',
      '',
      '[Click JS](javascript:alert(1))',
      '[Click Data](data:text/html,<script>alert(1)</script>)',
      '[Click VB](vbscript:msgbox(1))',
      '![Bad Img](javascript:alert(2))',
    ].join('\n');

    const html = markdownToAmebaHtml(malicious);

    // No raw dangerous elements or attributes may ever appear in rendered DOM
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<iframe\b/i);
    expect(html).not.toMatch(/<[^>]*\bon\w+\s*=/i);
    expect(html).not.toMatch(/href\s*=\s*"javascript:/i);
    expect(html).not.toMatch(/href\s*=\s*"data:/i);
    expect(html).not.toMatch(/href\s*=\s*"vbscript:/i);
    expect(html).not.toMatch(/src\s*=\s*"javascript:/i);

    // Parse as real HTML DOM and verify zero dangerous nodes or event attributes exist
    const container = document.createElement('div');
    container.innerHTML = html;
    expect(container.querySelector('script, iframe, img, a')).toBeNull();
    for (const el of Array.from(container.querySelectorAll('*'))) {
      for (const attr of Array.from(el.attributes)) {
        expect(attr.name.toLowerCase().startsWith('on')).toBe(false);
      }
    }

    // Raw tags are preserved only as harmless escaped text, and balanced parens in rejected links are stripped cleanly
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(html).toContain('&lt;iframe src=&quot;https://evil.example/embed&quot;&gt;&lt;/iframe&gt;');
    expect(html).toContain('<p>Click JS<br>Click Data<br>Click VB<br>Bad Img</p>');
  });

  it('prevents sentinel/NUL-byte placeholder injection in img alt attributes and preserves literal backticks in alt', () => {
    const attackPayload =
      '![](https://a.com/onerror=alert(1)//) ![\u0000TOKEN0\u0000](https://b.com/y)';
    const codeInAlt = '![`code`](https://a.com/x.png) and `![not-img](https://a.com/z.png)`';

    const parser = new DOMParser();

    const attackHtml = markdownToAmebaHtml(attackPayload);
    const attackDoc = parser.parseFromString(attackHtml, 'text/html');
    const attackImgs = Array.from(attackDoc.querySelectorAll('img'));
    expect(attackImgs).toHaveLength(2);
    expect(attackImgs[0].getAttribute('alt')).toBe('');
    expect(attackImgs[1].getAttribute('alt')).toBe('TOKEN0');
    for (const el of Array.from(attackDoc.body.querySelectorAll('*'))) {
      for (const attr of Array.from(el.attributes)) {
        expect(attr.name.toLowerCase().startsWith('on')).toBe(false);
      }
    }

    const altHtml = markdownToAmebaHtml(codeInAlt);
    const altDoc = parser.parseFromString(altHtml, 'text/html');
    const imgs = Array.from(altDoc.querySelectorAll('img'));
    expect(imgs).toHaveLength(1);
    expect(imgs[0].getAttribute('src')).toBe('https://a.com/x.png');
    expect(imgs[0].getAttribute('alt')).toBe('`code`');
    expect(altDoc.querySelector('code')?.textContent).toBe('![not-img](https://a.com/z.png)');
    for (const el of Array.from(altDoc.body.querySelectorAll('*'))) {
      for (const attr of Array.from(el.attributes)) {
        expect(attr.name.toLowerCase().startsWith('on')).toBe(false);
      }
    }
  });

  it('handles long unclosed link/image patterns in linear time (no ReDoS) while supporting parenthesized URLs', () => {
    const longUnclosedLink = `[link](https://${'a'.repeat(5000)} `;
    const longUnclosedImg = `![img](https://${'b'.repeat(5000)} `;

    const start = performance.now();
    const linkHtml = markdownToAmebaHtml(longUnclosedLink);
    const imgHtml = markdownToAmebaHtml(longUnclosedImg);
    const elapsedMs = performance.now() - start;

    expect(elapsedMs).toBeLessThan(200);
    expect(linkHtml).toBe(`<p>[link](https://${'a'.repeat(5000)}</p>`);
    expect(imgHtml).toBe(`<p>![img](https://${'b'.repeat(5000)}</p>`);

    // Parenthesized URLs (e.g. Wikipedia) and quoted titles continue to render properly
    const wikiMd =
      'See [TypeScript](https://en.wikipedia.org/wiki/TypeScript_(language) "TS Wiki") and ![Diagram](https://example.com/a_(1).png "fig").';
    const wikiHtml = markdownToAmebaHtml(wikiMd);
    expect(wikiHtml).toContain(
      '<a href="https://en.wikipedia.org/wiki/TypeScript_(language)" target="_blank" rel="noopener noreferrer">TypeScript</a>',
    );
    expect(wikiHtml).toContain(
      '<img src="https://example.com/a_(1).png" alt="Diagram" style="max-width:100%;height:auto;">',
    );
  });

  it('returns empty string for empty or whitespace-only input', () => {
    expect(markdownToAmebaHtml('')).toBe('');
    expect(markdownToAmebaHtml('   \n\t  ')).toBe('');
  });
});

describe('ameba-html helpers', () => {
  it('sanitizes link URLs strictly', () => {
    expect(sanitizeLinkUrl('https://blog.ameba.jp/')).toBe('https://blog.ameba.jp/');
    expect(sanitizeLinkUrl('http://example.com/a?b=1&c=2')).toBe('http://example.com/a?b=1&c=2');
    expect(sanitizeLinkUrl('mailto:test@example.com')).toBe('mailto:test@example.com');
    expect(sanitizeLinkUrl('mailto:test@example.com', false)).toBeNull();
    expect(sanitizeLinkUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeLinkUrl('java\tscript:alert(1)')).toBeNull();
    expect(sanitizeLinkUrl('data:text/html;base64,abc')).toBeNull();
    expect(sanitizeLinkUrl('/relative/path')).toBeNull();
  });

  it('normalizes hashtags by stripping leading # and full-width ＃', () => {
    expect(normalizeHashtag('#アメブロ')).toBe('アメブロ');
    expect(normalizeHashtag('＃＃SEO対策 ')).toBe('SEO対策');
    expect(normalizeHashtag('  markdown  ')).toBe('markdown');
    expect(escapeHtml(`<a>&"'`)).toBe('&lt;a&gt;&amp;&quot;&#39;');
  });
});
