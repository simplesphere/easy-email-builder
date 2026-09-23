import { escapeHtml, htmlToText, mergeTagHtml, stripMergeTagChips, textToHtml } from '../html';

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
});
