import {
  calloutCard,
  darkHero,
  featureRow,
  header,
  photo,
  sectionTitle,
  signOff,
  splitFeature,
  summaryRows,
} from './sections';
import type { EmailTemplate } from './types';

/**
 * Default starter: one of every block so a first-time user sees what the
 * builder can do before adding anything.
 */
export const SHOWCASE_TEMPLATE: EmailTemplate = {
  id: 'showcase',
  titleKey: 'showcaseTitle',
  descKey: 'showcaseDesc',
  blocks: [
    header(['Shop', 'Journal', 'Support']),
    darkHero({
      eyebrow: 'NEW SEASON',
      title: 'Build emails people love to open',
      body: 'Hi {{firstName}}, this starter shows every block in the builder. Click anything to edit it, or drag new blocks in from the left.',
      cta: 'Start designing',
    }),
    { type: 'spacer', height: 16 },
    { type: 'image', src: photo('acme-showcase'), alt: 'A desk with a laptop', radius: 12 },
    ...sectionTitle(
      'Everything you need',
      'Columns, images, buttons, products, testimonials and more. All of it exports to HTML that works in Gmail, Outlook and Apple Mail.',
    ),
    featureRow([
      {
        seed: 'acme-drag',
        title: 'Drag and drop',
        body: 'Reorder blocks or drop them into columns.',
      },
      {
        seed: 'acme-brand',
        title: 'Brand kit',
        body: 'Set colors and fonts once, use them everywhere.',
      },
      {
        seed: 'acme-tags',
        title: 'Merge tags',
        body: 'Personalize with fields such as {{company}}.',
      },
    ]),
    { type: 'divider' },
    splitFeature({
      seed: 'acme-story',
      title: 'Tell a story side by side',
      body: 'Pair an image with copy and a call to action. Columns stack neatly on phones.',
      cta: 'Read more',
    }),
    splitFeature({
      seed: 'acme-story-2',
      title: 'Flip the layout',
      body: 'Alternate sides to keep long emails easy to scan.',
      cta: 'See examples',
      imageRight: true,
    }),
    ...sectionTitle('Watch the two minute tour'),
    {
      type: 'video',
      url: '#',
      thumbnail: photo('acme-video', 1200, 675),
    },
    { type: 'spacer', height: 8 },
    ...sectionTitle('Featured products'),
    {
      type: 'product',
      title: 'The Everyday Backpack',
      description: 'Weatherproof, 22L, fits a 16 inch laptop. Our best seller.',
      price: '$89.00',
      buttonText: 'Shop now',
      url: '#',
      image: photo('acme-backpack', 400, 400),
    },
    {
      type: 'product',
      title: 'Insulated Bottle',
      description: 'Keeps drinks cold for 24 hours and hot for 12.',
      price: '$35.00',
      buttonText: 'Shop now',
      url: '#',
      image: photo('acme-bottle', 400, 400),
    },
    {
      type: 'quote',
      text: 'We rebuilt every campaign in an afternoon. Open rates are up and nobody had to touch code.',
      author: 'Sofia Alvarez',
      role: 'Head of Marketing, Brightside',
    },
    summaryRows([
      ['Blocks available', '14'],
      ['Starter templates', '9'],
      ['Lines of code to write', '0'],
    ]),
    {
      type: 'html',
      code: '<p style="margin:0;text-align:center;font-family:Arial,sans-serif;font-size:13px;color:#52525b">This line is a custom HTML block. Open the Code view to edit any part of the email by hand.</p>',
    },
    calloutCard({
      title: 'Short on time?',
      body: 'Describe the email you want and let the AI assistant draft it, then proofread it in one click.',
      cta: 'Try the AI assistant',
    }),
    ...signOff(),
  ],
};
