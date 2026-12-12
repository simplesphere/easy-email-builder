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
import { formatHtml } from '@shared/lib/code';
import { renderEmailDocument } from '../model/document';
import { importEmailHtml } from '../model/import';
import { renderBlocks } from '../model/serialize';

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
    expect(renderBlocks([text])).toMatch(
      /<div style="margin:0;[^"]*" class="eb-text">One<div>Two<\/div><\/div>/,
    );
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
    expect(html).toContain('max-width:176px');
    expect(html).toContain('<!--[if mso]><td width="176"');
    expect(html).toContain('max-width:359px');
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
    expect(html).toContain('role="article"');
    expect(html).toContain('<!--[if mso]>');
    expect(html).toContain('&zwnj;');
  });

  it('stacks columns on small screens', () => {
    const doc = createEmptyDocument({ blocks: [createContainer([50, 50])] });
    const html = renderEmailDocument(doc);
    expect(html).toContain('class="eb-col"');
    expect(html).toContain('@media only screen and (max-width:600px)');
    expect(html).toContain('.eb-col{max-width:100% !important');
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

describe('email client compatibility', () => {
  it('lays every block out with presentation tables and no svg', async () => {
    const { createSocial, createDivider } = await import('@features/editor');
    const html = renderBlocks([
      createButton(DEFAULT_BRAND_KIT, { text: 'Go', url: 'https://a.test' }),
      createSocial(),
      createDivider(),
    ]);
    expect(html).not.toContain('<svg');
    expect(html).not.toMatch(/<div style="padding/);
    expect(html).toContain('role="presentation"');
    expect(html).toContain('bgcolor="#1f3a5f"');
    expect(html).toContain('mso-padding-alt');
  });

  it('gives images pixel widths for outlook', () => {
    const html = renderBlocks([createImage({ src: 'https://i.test/a.png', alt: 'A', link: '' })]);
    expect(html).toMatch(/width="\d+"/);
    expect(html).toContain('height:auto');
  });

  it('sanitizes custom html blocks', () => {
    const html = renderBlocks([
      createHtml('<p onclick="x()">ok</p><script>bad()</script><iframe src="x"></iframe>'),
    ]);
    expect(html).toContain('<p>ok</p>');
    expect(html).not.toMatch(/script|iframe|onclick/);
  });
});

describe('importEmailHtml', () => {
  const build = () => {
    const container = createContainer([50, 50]);
    container.columns[0]!.blocks.push(createText(DEFAULT_BRAND_KIT, 'Left'));
    const doc = createEmptyDocument({
      blocks: [
        createHeading(DEFAULT_BRAND_KIT, 'Hello'),
        createButton(DEFAULT_BRAND_KIT, { text: 'Go', url: 'https://a.test' }),
        container,
      ],
    });
    return { doc, source: formatHtml(renderEmailDocument(doc, { markers: true })) };
  };

  it('returns the same blocks for untouched source', () => {
    const { doc, source } = build();
    expect(importEmailHtml(source, source, doc.blocks)).toEqual(doc.blocks);
  });

  it('maps text, button and nested edits back onto their blocks', () => {
    const { doc, source } = build();
    const edited = source
      .replace('>Hello<', '>Hi {{firstName}}<')
      .replace('>Go<', '>Buy<')
      .replace('https://a.test', 'https://b.test')
      .replace('>Left<', '>Changed<');
    const blocks = importEmailHtml(edited, source, doc.blocks)!;
    expect(blocks).toHaveLength(3);
    expect(blocks[0]).toMatchObject({ id: doc.blocks[0]!.id, type: 'heading' });
    expect((blocks[0] as { html: string }).html).toContain('data-merge="firstName"');
    expect(blocks[1]).toMatchObject({ type: 'button', text: 'Buy', url: 'https://b.test' });
    const column = (blocks[2] as (typeof doc.blocks)[2] & { type: 'container' }).columns[0]!;
    expect(column.blocks[0]).toMatchObject({ type: 'text', html: 'Changed' });
  });

  it('drops removed blocks and keeps new markup as sanitized html', () => {
    const { doc, source } = build();
    const marker = `<!--eb:block ${doc.blocks[1]!.id}-->`;
    const start = source.indexOf(marker);
    const end = source.indexOf('<!--/eb-->', start) + '<!--/eb-->'.length;
    const edited = `${source.slice(0, start)}<p>New <img src="javascript:x" onerror="bad()"></p><script>bad()</script>${source.slice(end)}`;
    const blocks = importEmailHtml(edited, source, doc.blocks)!;
    expect(blocks.map((block) => block.type)).toEqual(['heading', 'html', 'container']);
    const code = (blocks[1] as { code: string }).code;
    expect(code).toContain('New');
    expect(code).not.toMatch(/script|onerror|javascript/);
  });

  it('rejects script urls written into a button', () => {
    const { doc, source } = build();
    const blocks = importEmailHtml(
      source.replace('https://a.test', 'javascript:alert(1)'),
      source,
      doc.blocks,
    )!;
    expect(blocks[1]).toMatchObject({ type: 'button', url: '#' });
  });
});
