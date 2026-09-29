import {
  createButton,
  createContainer,
  createEmptyDocument,
  createHeading,
  createHtml,
  createImage,
  createSpacer,
  createText,
  DEFAULT_BRAND_KIT,
} from '@features/editor';
import { mergeTagHtml } from '@shared/lib/html';
import { renderBlocks, renderEmailDocument } from '../model/serialize';

describe('renderBlocks', () => {
  it('renders heading with inline styles and strips merge chips', () => {
    const heading = createHeading(DEFAULT_BRAND_KIT, `Hi ${mergeTagHtml('firstName')}`);
    const html = renderBlocks([heading]);
    expect(html).toContain('<h2');
    expect(html).toContain('Hi {{firstName}}');
    expect(html).not.toContain('eb-merge-tag');
    expect(html).toContain(`color:${DEFAULT_BRAND_KIT.headingColor}`);
  });

  it('escapes button text and url', () => {
    const button = createButton(DEFAULT_BRAND_KIT, {
      text: 'A<b>',
      url: 'https://x.test/?a=1&b=2',
    });
    const html = renderBlocks([button]);
    expect(html).toContain('A&lt;b&gt;');
    expect(html).toContain('href="https://x.test/?a=1&amp;b=2"');
  });

  it('neutralises script urls', () => {
    const button = createButton(DEFAULT_BRAND_KIT, { text: 'x', url: 'javascript:alert(1)' });
    expect(renderBlocks([button])).toContain('href="#"');
  });

  it('keeps tampered style values inside their attribute', () => {
    const heading = { ...createHeading(DEFAULT_BRAND_KIT, 'x'), color: 'red" onclick="bad()' };
    const html = renderBlocks([heading]);
    expect(html).not.toContain('onclick="');
    expect(html).toContain('color:red&quot; onclick=&quot;bad()');
  });

  it('wraps text in a div so multi-line content keeps its styles', () => {
    const text = createText(DEFAULT_BRAND_KIT, 'One<div>Two</div>');
    expect(renderBlocks([text])).toMatch(/<div style="margin:0;[^"]*">One<div>Two<\/div><\/div>/);
  });

  it('inlines the text colour on rich text links', () => {
    const text = {
      ...createText(DEFAULT_BRAND_KIT, '<a href="https://a.test">x</a>'),
      color: '#123456',
    };
    expect(renderBlocks([text])).toContain(
      '<a style="color:#123456;text-decoration:underline" href="https://a.test">',
    );
  });

  it('sanitizes rich text html', () => {
    const text = createText(DEFAULT_BRAND_KIT, 'a<img src=x onerror="bad()">');
    expect(renderBlocks([text])).not.toContain('onerror');
  });

  it('omits images without a source and wraps linked images', () => {
    expect(renderBlocks([createImage({ src: '', alt: '', link: '' })])).not.toContain('<img');
    const linked = renderBlocks([
      createImage({ src: 'https://i.test/a.png', alt: 'A', link: 'https://l' }),
    ]);
    expect(linked).toContain('<a href="https://l"><img');
  });

  it('renders containers as tables with column widths', () => {
    const container = createContainer([33, 67]);
    container.columns[0]!.blocks.push(createText(DEFAULT_BRAND_KIT, 'Left'));
    const html = renderBlocks([container]);
    expect(html).toContain('<table');
    expect(html).toContain('width:33%');
    expect(html).toContain('width:67%');
    expect(html).toContain('Left');
  });

  it('passes raw html blocks through and renders spacers', () => {
    const html = renderBlocks([createHtml('<b>raw</b>'), createSpacer(24)]);
    expect(html).toContain('<b>raw</b>');
    expect(html).toContain('height:24px');
  });

  it('applies wrapper background and hide-mobile class', () => {
    const text = createText(DEFAULT_BRAND_KIT, 'x');
    text.hideOnMobile = true;
    text.background = { ...text.background, mode: 'color', color: '#ff0000' };
    const html = renderBlocks([text]);
    expect(html).toContain('background-color:#ff0000');
    expect(html).toContain('class="hide-mobile"');
  });
});

describe('renderEmailDocument', () => {
  it('produces a full document with subject and preheader', () => {
    const doc = createEmptyDocument({
      title: 'My Email',
      settings: { ...createEmptyDocument().settings, subject: 'Hello', preheader: 'Peek' },
    });
    const html = renderEmailDocument(doc);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).toContain('<title>Hello</title>');
    expect(html).toContain('Peek');
    expect(html).toContain('max-width:600px');
    expect(html).toContain('width="600"');
    expect(html).toContain('&zwnj;');
  });

  it('stacks columns on small screens', () => {
    const doc = createEmptyDocument({ blocks: [createContainer([50, 50])] });
    const html = renderEmailDocument(doc);
    expect(html).toContain('class="eb-col"');
    expect(html).toContain('@media (max-width:600px)');
    expect(html).toContain('.eb-col{display:block !important');
  });
});

describe('composite blocks', () => {
  it('renders product, quote and footer with merge tag links', async () => {
    const { createFooter, createProduct, createQuote } = await import('@features/editor');
    const html = renderBlocks([
      createProduct(DEFAULT_BRAND_KIT, { title: 'Bag <1>', price: '$9' }),
      createQuote(DEFAULT_BRAND_KIT, { text: 'Great', author: 'Ann', role: 'CEO' }),
      createFooter(DEFAULT_BRAND_KIT),
    ]);
    expect(html).toContain('Bag &lt;1&gt;');
    expect(html).toContain('<blockquote');
    expect(html).toContain('{{unsubscribeUrl}}');
    expect(html).toContain('{{viewInBrowserUrl}}');
  });
});
