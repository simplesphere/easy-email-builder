import { formatHtml, highlightHtml, normalizeHtml } from '..';

describe('formatHtml', () => {
  it('indents nested block tags and keeps inline content on one line', () => {
    const html = '<table><tr><td><p>Hi <a href="#">there</a> friend</p></td></tr></table>';
    expect(formatHtml(html)).toBe(
      [
        '<table>',
        '  <tr>',
        '    <td>',
        '      <p>Hi <a href="#">there</a> friend</p>',
        '    </td>',
        '  </tr>',
        '</table>',
      ].join('\n'),
    );
  });

  it('does not change meaning', () => {
    const html = '<div><p>One <b>two</b> three</p><hr><p>Four</p></div>';
    expect(normalizeHtml(formatHtml(html))).toBe(normalizeHtml(html));
  });

  it('puts comments on their own line', () => {
    expect(formatHtml('<div><!--eb:block a--><p>x</p><!--/eb--></div>')).toContain(
      '\n  <!--eb:block a-->\n',
    );
  });
});

describe('highlightHtml', () => {
  it('classifies tags, attributes, strings and text', () => {
    const tokens = highlightHtml('<a href="#">x</a><!--c-->');
    expect(tokens.map((token) => token.kind)).toEqual([
      'tag',
      'text',
      'attr',
      'punct',
      'string',
      'punct',
      'text',
      'tag',
      'punct',
      'comment',
    ]);
    expect(tokens.map((token) => token.value).join('')).toBe('<a href="#">x</a><!--c-->');
  });

  it('survives half typed markup', () => {
    const source = '<td style="color:red';
    expect(
      highlightHtml(source)
        .map((token) => token.value)
        .join(''),
    ).toBe(source);
  });
});
