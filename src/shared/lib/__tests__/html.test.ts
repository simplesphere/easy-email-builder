import {
  escapeHtml,
  htmlToText,
  mergeTagHtml,
  normalizeLinkUrl,
  chipMergeTags,
  safeUrl,
  sanitizeEmailHtml,
  sanitizeRichHtml,
  stripMergeTagChips,
  textToHtml,
} from '../html';

describe('html helpers', () => {
  it('escapes special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    );
  });

  it('converts text to html with merge chips and line breaks', () => {
    const html = textToHtml('Hi {{firstName}}\nBye');
    expect(html).toContain(mergeTagHtml('firstName'));
    expect(html).toContain('<br>');
  });

  it('round-trips merge chips back to tokens', () => {
    expect(stripMergeTagChips(`a ${mergeTagHtml('x')} b`)).toBe('a {{x}} b');
  });

  it('flattens html to text', () => {
    expect(htmlToText('<p>Hi <b>there</b></p>')).toBe('Hi there');
  });

  it('does not execute handlers while flattening html', () => {
    const spy = jest.fn();
    (window as unknown as { __xss: jest.Mock }).__xss = spy;
    htmlToText('<img src="x" onerror="window.__xss()">');
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('safeUrl', () => {
  it.each(['https://a.com', 'http://a.com', 'mailto:a@b.c', 'tel:123', '#top', '/path', '{{url}}'])(
    'keeps %s',
    (url) => {
      expect(safeUrl(url)).toBe(url);
    },
  );

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\tscript:alert(1)',
    'data:text/html,x',
  ])('neutralises %s', (url) => {
    expect(safeUrl(url)).toBe('#');
  });

  it('neutralises a script scheme hidden behind a merge tag', () => {
    expect(safeUrl('{{promo}}javascript:alert(1)')).toBe('#');
    expect(safeUrl('{{base}}/path')).toBe('{{base}}/path');
  });

  it('adds https to bare domains', () => {
    expect(normalizeLinkUrl('example.com')).toBe('https://example.com');
    expect(normalizeLinkUrl('javascript:alert(1)')).toBe('#');
  });
});

describe('sanitizeRichHtml', () => {
  it('keeps inline formatting and merge chips', () => {
    const html = `<b>Hi</b> <a href="https://a.com">x</a> ${mergeTagHtml('firstName')}`;
    expect(sanitizeRichHtml(html)).toBe(html);
  });

  it('drops scripts, handlers and unsafe urls', () => {
    const out = sanitizeRichHtml(
      '<p onclick="x()">a<script>bad()</script><img src=x onerror="bad()"><a href="javascript:bad()">b</a></p>',
    );
    expect(out).toBe('<p>a<a href="#">b</a></p>');
  });

  it('unwraps unknown tags but keeps their text', () => {
    expect(sanitizeRichHtml('<article><em>ok</em></article>')).toBe('<em>ok</em>');
  });

  it('removes styles that load resources', () => {
    expect(sanitizeRichHtml('<span style="background:url(x)">a</span>')).toBe('<span>a</span>');
  });
});

describe('sanitizeEmailHtml', () => {
  it('keeps table layout, images and inline styles', () => {
    const html =
      '<table role="presentation" width="100%"><tbody><tr><td align="center" style="padding:8px"><img src="https://i.test/a.png" alt="A" width="40"></td></tr></tbody></table>';
    expect(sanitizeEmailHtml(html)).toBe(html);
  });

  it('drops active content, handlers and comments', () => {
    const out = sanitizeEmailHtml(
      '<p onclick="x()">a</p><script>x()</script><iframe src="x"></iframe><form><input></form><!--c--><a href="javascript:x()">l</a><img src="data:text/html,x"><base href="//evil">',
    );
    expect(out).toBe('<p>a</p><a href="#">l</a><img>');
  });

  it('removes styles that load resources', () => {
    expect(sanitizeEmailHtml('<td style="background:url(x)">a</td>')).not.toContain('url(');
  });
});

describe('chipMergeTags', () => {
  it('wraps tokens in text but not in attributes', () => {
    const out = chipMergeTags('<a href="{{unsubscribeUrl}}">Hi {{firstName}}</a>');
    expect(out).toContain('href="{{unsubscribeUrl}}"');
    expect(out).toContain('data-merge="firstName"');
    expect(chipMergeTags(out)).toBe(out);
  });
});

describe('sanitizer without a DOM', () => {
  const original = globalThis.DOMParser;
  beforeEach(() => {
    // @ts-expect-error simulate a server runtime
    delete globalThis.DOMParser;
  });
  afterEach(() => {
    globalThis.DOMParser = original;
  });

  it.each([
    '<iframe src=https://evil.example>',
    '<a href="&#106;avascript:alert(1)">x</a>',
    '<img src=x/onerror=alert(1)>',
    '<a href="javajavascript:script:alert(1)">x</a>',
  ])('leaves no live markup for %s', (html) => {
    expect(sanitizeEmailHtml(html)).not.toMatch(/</);
    expect(sanitizeRichHtml(html)).not.toMatch(/</);
  });
});
