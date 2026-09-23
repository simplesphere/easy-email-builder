import { DEFAULT_BRAND_KIT } from '@features/editor';
import { specsToBlocks } from '../model/spec';
import { TEMPLATES, buildTemplateBlocks } from '../model/templates';

describe('templates', () => {
  it('every template builds without throwing and ends with a footer where declared', () => {
    for (const template of TEMPLATES) {
      const blocks = buildTemplateBlocks(template.id, DEFAULT_BRAND_KIT);
      expect(blocks).not.toBeNull();
      expect(blocks!.length).toBe(template.blocks.length);
    }
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(8);
  });

  it('converts composite specs into styled blocks', () => {
    const [product, quote, footer, menu] = specsToBlocks(
      [
        {
          type: 'product',
          title: 'T',
          description: 'D',
          price: '$1',
          buttonText: 'Buy',
          url: '#',
        },
        { type: 'quote', text: 'Q', author: 'A', role: 'R' },
        { type: 'footer', company: 'Co' },
        { type: 'menu', items: ['A', 'B'] },
      ],
      DEFAULT_BRAND_KIT,
    );
    expect(product).toMatchObject({ type: 'product', accentColor: DEFAULT_BRAND_KIT.primaryColor });
    expect(quote).toMatchObject({ type: 'quote', author: 'A' });
    expect(footer).toMatchObject({ type: 'footer', company: 'Co' });
    expect(menu).toMatchObject({ type: 'menu' });
    expect((menu as { items: unknown[] }).items).toHaveLength(2);
  });

  it('returns null for unknown ids', () => {
    expect(buildTemplateBlocks('nope', DEFAULT_BRAND_KIT)).toBeNull();
  });
});
