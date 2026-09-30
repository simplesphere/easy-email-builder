import type { Block, BrandKit } from '@features/editor';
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
import { SHOWCASE_TEMPLATE } from './showcase';
import { specsToBlocks } from './spec';
import type { EmailTemplate } from './types';

export const TEMPLATES: ReadonlyArray<EmailTemplate> = [
  SHOWCASE_TEMPLATE,
  {
    id: 'welcome',
    titleKey: 'welcomeTitle',
    descKey: 'welcomeDesc',
    blocks: [
      header(),
      { type: 'image', src: photo('acme-welcome'), alt: 'Welcome', radius: 12 },
      { type: 'spacer', height: 8 },
      { type: 'heading', html: 'Welcome to Acme!', align: 'center', fontSize: 30 },
      {
        type: 'text',
        html: 'Hi {{firstName}}, thanks for joining us. Your account is ready, and we put together a few things to help you hit the ground running.',
        align: 'center',
      },
      { type: 'button', text: 'Get Started', url: '#', align: 'center' },
      { type: 'spacer', height: 16 },
      { type: 'divider' },
      ...sectionTitle(
        'Three ways to get started',
        'Most people finish setup in under five minutes.',
      ),
      featureRow([
        {
          seed: 'acme-profile',
          title: 'Set up your profile',
          body: 'Add a photo and pick the topics you care about.',
        },
        {
          seed: 'acme-team',
          title: 'Invite your team',
          body: 'Work together on shared projects from day one.',
        },
        {
          seed: 'acme-apps',
          title: 'Get the app',
          body: 'Stay in sync on iOS, Android and desktop.',
        },
      ]),
      { type: 'spacer', height: 8 },
      {
        type: 'quote',
        text: 'Acme replaced three tools for us in the first week. Onboarding was painless.',
        author: 'Sofia Alvarez',
        role: 'Founder, Brightside Studio',
      },
      calloutCard({
        title: 'Need a hand?',
        body: 'Our support team replies in under an hour, seven days a week.',
        cta: 'Visit the help center',
      }),
      ...signOff(),
    ],
  },
  {
    id: 'newsletter',
    titleKey: 'newsletterTitle',
    descKey: 'newsletterDesc',
    blocks: [
      header(['Blog', 'Product', 'Pricing']),
      { type: 'text', html: 'Issue 42 | {{currentDate}}', align: 'center', fontSize: 12 },
      { type: 'heading', html: 'Monthly Update', align: 'center', fontSize: 32 },
      {
        type: 'text',
        html: 'Hi {{firstName}}, here is everything that shipped, what we learned and what is coming next.',
        align: 'center',
      },
      { type: 'image', src: photo('acme-feature-story'), alt: 'Featured story', radius: 12 },
      { type: 'heading', html: 'Featured: how we rebuilt search', fontSize: 22 },
      {
        type: 'text',
        html: 'Search is now three times faster and understands typos, synonyms and natural questions. Here is the story of how the team got there in six weeks.',
      },
      { type: 'button', text: 'Read the story', url: '#', align: 'left' },
      { type: 'spacer', height: 12 },
      { type: 'divider' },
      ...sectionTitle('More from the blog'),
      featureRow([
        {
          seed: 'acme-design',
          title: 'Design notes',
          body: 'Why we moved to a softer, calmer interface.',
        },
        {
          seed: 'acme-customers',
          title: 'Customer story',
          body: 'How Northwind cut reporting time in half.',
        },
      ]),
      splitFeature({
        seed: 'acme-webinar',
        title: 'Live Q&A next Thursday',
        body: 'Bring your questions about the new release. We will answer them all.',
        cta: 'Save a seat',
        imageRight: true,
      }),
      calloutCard({
        title: 'Know someone who would like this?',
        body: 'Forward this email or share your referral link and you both get a month free.',
        cta: 'Share Acme',
      }),
      ...signOff(),
    ],
  },
  {
    id: 'announcement',
    titleKey: 'announcementTitle',
    descKey: 'announcementDesc',
    blocks: [
      header(),
      darkHero({
        eyebrow: 'INTRODUCING',
        title: 'Acme Studio 2.0',
        body: 'Everything you loved, rebuilt to be twice as fast, with real-time collaboration built in.',
        cta: 'See what is new',
      }),
      { type: 'spacer', height: 16 },
      { type: 'image', src: photo('acme-launch'), alt: 'Acme Studio 2.0', radius: 12 },
      ...sectionTitle('What is new', 'Three upgrades our customers asked for the most.'),
      featureRow([
        {
          seed: 'acme-speed',
          title: 'Twice as fast',
          body: 'Projects open instantly, even huge ones.',
        },
        { seed: 'acme-collab', title: 'Live cursors', body: 'See teammates edit in real time.' },
        {
          seed: 'acme-history',
          title: 'Version history',
          body: 'Roll back any change in one click.',
        },
      ]),
      splitFeature({
        seed: 'acme-ai',
        title: 'A smarter assistant',
        body: 'Draft copy, summarize feedback and clean up layouts with one prompt.',
        cta: 'Try it now',
      }),
      {
        type: 'quote',
        text: 'The new version feels like a different product. Our team moved over in a day.',
        author: 'Daniel Okafor',
        role: 'Design Lead, Fieldnote',
      },
      calloutCard({
        title: 'Upgrade is free for every plan',
        body: 'Your workspace switches over automatically this week.',
        cta: 'Read the release notes',
      }),
      ...signOff(),
    ],
  },
  {
    id: 'transactional',
    titleKey: 'transactionalTitle',
    descKey: 'transactionalDesc',
    blocks: [
      header(['Orders', 'Help']),
      { type: 'heading', html: 'Order Confirmed', align: 'center', fontSize: 28 },
      {
        type: 'text',
        html: 'Hi {{firstName}}, thanks for your order. We are packing it now and will email you tracking details as soon as it ships.',
        align: 'center',
      },
      { type: 'button', text: 'Track your order', url: '#', align: 'center' },
      { type: 'spacer', height: 12 },
      summaryRows([
        ['Order number', '#A-10482'],
        ['Order date', '{{currentDate}}'],
        ['Estimated delivery', '3 to 5 business days'],
      ]),
      { type: 'spacer', height: 8 },
      {
        type: 'product',
        title: 'The Everyday Backpack',
        description: 'Charcoal, 22L. Quantity 1.',
        price: '$89.00',
        buttonText: 'View item',
        url: '#',
        image: photo('acme-backpack', 400, 400),
      },
      {
        type: 'product',
        title: 'Merino Travel Beanie',
        description: 'Oat. Quantity 2.',
        price: '$48.00',
        buttonText: 'View item',
        url: '#',
        image: photo('acme-beanie', 400, 400),
      },
      summaryRows([
        ['Subtotal', '$137.00'],
        ['Shipping', 'Free'],
        ['Tax', '$11.30'],
        ['Total', '$148.30'],
      ]),
      {
        type: 'container',
        widths: [50, 50],
        columns: [
          [
            { type: 'heading', html: 'Shipping to', fontSize: 14 },
            {
              type: 'text',
              html: '{{firstName}} {{lastName}}\n123 Market Street\nSan Francisco, CA 94103',
              fontSize: 13,
            },
          ],
          [
            { type: 'heading', html: 'Payment', fontSize: 14 },
            { type: 'text', html: 'Visa ending in 4242\nBilled on {{currentDate}}', fontSize: 13 },
          ],
        ],
      },
      { type: 'divider' },
      {
        type: 'text',
        html: 'Questions about your order? Reply to this email and a real person will help.',
        align: 'center',
        fontSize: 13,
      },
      { type: 'footer', note: '' },
    ],
  },
  {
    id: 'promo',
    titleKey: 'promoTitle',
    descKey: 'promoDesc',
    blocks: [
      header(),
      darkHero({
        eyebrow: 'ONE WEEK ONLY',
        title: 'Spring Sale: 30% off everything',
        body: 'Use code SPRING30 at checkout, {{firstName}}. Ends Sunday at midnight.',
        cta: 'Shop the sale',
      }),
      { type: 'spacer', height: 16 },
      ...sectionTitle('Best sellers, now on sale'),
      {
        type: 'container',
        widths: [50, 50],
        columns: [
          [
            {
              type: 'image',
              src: photo('acme-bag', 600, 600),
              alt: 'Everyday Backpack',
              radius: 12,
            },
            { type: 'heading', html: 'Everyday Backpack', fontSize: 16, align: 'center' },
            { type: 'text', html: '$89.00  now $62.30', align: 'center' },
            { type: 'button', text: 'Shop now', url: '#', align: 'center' },
          ],
          [
            {
              type: 'image',
              src: photo('acme-bottle', 600, 600),
              alt: 'Insulated Bottle',
              radius: 12,
            },
            { type: 'heading', html: 'Insulated Bottle', fontSize: 16, align: 'center' },
            { type: 'text', html: '$35.00  now $24.50', align: 'center' },
            { type: 'button', text: 'Shop now', url: '#', align: 'center' },
          ],
        ],
      },
      {
        type: 'product',
        title: 'Weekend Duffel',
        description: 'Water resistant canvas with leather handles. Fits a long weekend.',
        price: '$140.00  now $98.00',
        buttonText: 'Shop now',
        url: '#',
        image: photo('acme-duffel', 400, 400),
      },
      calloutCard({
        title: 'Free shipping over $50',
        body: 'Plus free returns for 60 days on every sale item.',
        cta: 'Browse all deals',
      }),
      ...signOff(),
    ],
  },
  {
    id: 'event',
    titleKey: 'eventTitle',
    descKey: 'eventDesc',
    blocks: [
      header(['Events', 'Community']),
      { type: 'image', src: photo('acme-event'), alt: 'Product Deep Dive', radius: 12 },
      { type: 'text', html: 'LIVE WEBINAR', align: 'center', fontSize: 12 },
      {
        type: 'heading',
        html: 'You are invited: Product Deep Dive',
        align: 'center',
        fontSize: 28,
      },
      {
        type: 'text',
        html: 'Join us for a live walkthrough of what is coming next quarter, with time for your questions at the end.',
        align: 'center',
      },
      summaryRows([
        ['Date', 'Thursday, May 14'],
        ['Time', '11:00 AM PT'],
        ['Where', 'Online, link after sign up'],
      ]),
      { type: 'spacer', height: 8 },
      { type: 'button', text: 'Save my seat', url: '#', align: 'center' },
      { type: 'divider' },
      ...sectionTitle('Your hosts'),
      featureRow([
        { seed: 'acme-host-1', title: 'Maya Chen', body: 'VP of Product' },
        { seed: 'acme-host-2', title: 'Leo Martins', body: 'Head of Design' },
        { seed: 'acme-host-3', title: 'Ava Reid', body: 'Customer Success' },
      ]),
      {
        type: 'quote',
        text: 'The last session was the most useful hour I spent all month.',
        author: 'Priya Natarajan',
        role: 'Operations Lead, Northwind',
      },
      ...signOff(),
    ],
  },
  {
    id: 'cart',
    titleKey: 'cartTitle',
    descKey: 'cartDesc',
    blocks: [
      header(),
      { type: 'heading', html: 'You left something behind', align: 'center', fontSize: 28 },
      {
        type: 'text',
        html: 'Hi {{firstName}}, your cart is saved and ready whenever you are. Items sell out fast, so we are holding them for 48 hours.',
        align: 'center',
      },
      {
        type: 'product',
        title: 'Wireless Headphones',
        description: 'Noise cancelling, 30 hour battery. Midnight.',
        price: '$129.00',
        buttonText: 'Complete checkout',
        url: '#',
        image: photo('acme-headphones', 400, 400),
      },
      {
        type: 'product',
        title: 'Charging Case',
        description: 'Fast wireless charging. Fits every Acme headphone.',
        price: '$29.00',
        buttonText: 'Complete checkout',
        url: '#',
        image: photo('acme-case', 400, 400),
      },
      { type: 'button', text: 'Return to my cart', url: '#', align: 'center' },
      { type: 'spacer', height: 12 },
      {
        type: 'container',
        columns: [
          [
            { type: 'heading', html: 'Free shipping', fontSize: 14, align: 'center' },
            { type: 'text', html: 'On every order over $50', fontSize: 12, align: 'center' },
          ],
          [
            { type: 'heading', html: '60 day returns', fontSize: 14, align: 'center' },
            { type: 'text', html: 'No questions asked', fontSize: 12, align: 'center' },
          ],
          [
            { type: 'heading', html: '2 year warranty', fontSize: 14, align: 'center' },
            { type: 'text', html: 'Covered on all audio', fontSize: 12, align: 'center' },
          ],
        ],
      },
      {
        type: 'quote',
        text: 'Best headphones I have owned. The battery genuinely lasts all week.',
        author: 'Marcus Lee',
        role: 'Verified customer',
      },
      { type: 'text', html: 'Questions? Reply to this email and we will help.', align: 'center' },
      ...signOff(),
    ],
  },
  {
    id: 'feedback',
    titleKey: 'feedbackTitle',
    descKey: 'feedbackDesc',
    blocks: [
      header(),
      { type: 'heading', html: 'How did we do?', align: 'center', fontSize: 28 },
      {
        type: 'text',
        html: 'Thanks for your recent order, {{firstName}}. Two minutes of your time helps us make Acme better for everyone.',
        align: 'center',
      },
      {
        type: 'container',
        columns: [1, 2, 3, 4, 5].map((score) => [
          {
            type: 'button' as const,
            text: String(score),
            url: '#',
            align: 'center' as const,
          },
        ]),
      },
      {
        type: 'container',
        widths: [50, 50],
        columns: [
          [{ type: 'text', html: 'Not great', fontSize: 12 }],
          [{ type: 'text', html: 'Loved it', fontSize: 12, align: 'right' }],
        ],
      },
      { type: 'spacer', height: 8 },
      { type: 'button', text: 'Leave a review', url: '#', align: 'center' },
      { type: 'divider' },
      splitFeature({
        seed: 'acme-thanks',
        title: 'A small thank you',
        body: 'Finish the survey and get 15% off your next order. The code arrives by email.',
        cta: 'Take the survey',
      }),
      {
        type: 'quote',
        text: 'Fast shipping and the fit was perfect. Will order again.',
        author: 'Marcus Lee',
        role: 'Verified customer',
      },
      ...signOff(),
    ],
  },
];

/**
 * Materialises a template into concrete blocks styled with the current brand kit.
 */
export function buildTemplateBlocks(templateId: string, brand: BrandKit): Block[] | null {
  const template = TEMPLATES.find((item) => item.id === templateId);
  if (!template) return null;
  return specsToBlocks(template.blocks, brand);
}
