import type { Block, BrandKit } from '@features/editor';
import { specsToBlocks } from './spec';
import type { EmailTemplate } from './types';

export const TEMPLATES: ReadonlyArray<EmailTemplate> = [
  {
    id: 'welcome',
    titleKey: 'welcomeTitle',
    descKey: 'welcomeDesc',
    blocks: [
      { type: 'heading', html: 'Welcome to Acme!' },
      {
        type: 'text',
        html: 'Hi {{firstName}}, thanks for joining us. Here is what to expect from your subscription.',
      },
      { type: 'spacer', height: 24 },
      { type: 'button', text: 'Get Started', url: '#', align: 'center' },
    ],
  },
  {
    id: 'newsletter',
    titleKey: 'newsletterTitle',
    descKey: 'newsletterDesc',
    blocks: [
      { type: 'menu', items: ['Blog', 'Product', 'Pricing'] },
      { type: 'heading', html: 'Monthly Update' },
      { type: 'text', html: 'Here is what is new this month.' },
      { type: 'divider' },
      { type: 'heading', html: 'Featured Article' },
      { type: 'text', html: 'A short summary of the article goes here.' },
      { type: 'button', text: 'Read more', url: '#', align: 'left' },
      { type: 'spacer', height: 24 },
      { type: 'social' },
      { type: 'footer' },
    ],
  },
  {
    id: 'announcement',
    titleKey: 'announcementTitle',
    descKey: 'announcementDesc',
    blocks: [
      { type: 'heading', html: 'Big news' },
      { type: 'text', html: 'We are thrilled to announce our newest feature.' },
      { type: 'spacer', height: 16 },
      { type: 'button', text: 'See what is new', url: '#', align: 'center' },
    ],
  },
  {
    id: 'transactional',
    titleKey: 'transactionalTitle',
    descKey: 'transactionalDesc',
    blocks: [
      { type: 'heading', html: 'Order Confirmed' },
      {
        type: 'text',
        html: 'Hi {{firstName}}, your order has been received and is being processed.',
      },
      { type: 'divider' },
      { type: 'text', html: 'Order #12345, total $XX.XX' },
      { type: 'footer', note: '' },
    ],
  },
  {
    id: 'promo',
    titleKey: 'promoTitle',
    descKey: 'promoDesc',
    blocks: [
      { type: 'heading', html: 'Spring Sale: 30% off everything', align: 'center' },
      {
        type: 'text',
        html: 'For one week only, {{firstName}}. Use code SPRING30 at checkout.',
        align: 'center',
      },
      { type: 'spacer', height: 16 },
      {
        type: 'product',
        title: 'The Everyday Backpack',
        description: 'Weatherproof, 22L, fits a 16 inch laptop. Our best seller.',
        price: '$89.00 $62.30',
        buttonText: 'Shop now',
        url: '#',
      },
      { type: 'spacer', height: 16 },
      { type: 'button', text: 'Browse the sale', url: '#', align: 'center' },
      { type: 'footer' },
    ],
  },
  {
    id: 'event',
    titleKey: 'eventTitle',
    descKey: 'eventDesc',
    blocks: [
      { type: 'heading', html: 'You are invited: Product Deep Dive', align: 'center' },
      {
        type: 'text',
        html: 'Join us on Thursday at 11:00 AM PT for a live walkthrough of what is coming next quarter.',
        align: 'center',
      },
      { type: 'spacer', height: 16 },
      { type: 'button', text: 'Save my seat', url: '#', align: 'center' },
      { type: 'divider' },
      {
        type: 'quote',
        text: 'The last session was the most useful hour I spent all month.',
        author: 'Priya Natarajan',
        role: 'Operations Lead, Northwind',
      },
      { type: 'footer' },
    ],
  },
  {
    id: 'cart',
    titleKey: 'cartTitle',
    descKey: 'cartDesc',
    blocks: [
      { type: 'heading', html: 'You left something behind' },
      {
        type: 'text',
        html: 'Hi {{firstName}}, your cart is saved and ready whenever you are.',
      },
      {
        type: 'product',
        title: 'Wireless Headphones',
        description: 'Noise cancelling, 30 hour battery, in your cart.',
        price: '$129.00',
        buttonText: 'Complete checkout',
        url: '#',
      },
      { type: 'spacer', height: 12 },
      { type: 'text', html: 'Questions? Reply to this email and we will help.' },
      { type: 'footer' },
    ],
  },
  {
    id: 'feedback',
    titleKey: 'feedbackTitle',
    descKey: 'feedbackDesc',
    blocks: [
      { type: 'heading', html: 'How did we do?' },
      {
        type: 'text',
        html: 'Thanks for your recent order, {{firstName}}. Two minutes of your time helps us improve.',
      },
      { type: 'button', text: 'Leave a review', url: '#', align: 'center' },
      { type: 'spacer', height: 16 },
      {
        type: 'quote',
        text: 'Fast shipping and the fit was perfect. Will order again.',
        author: 'Marcus Lee',
        role: 'Verified customer',
      },
      { type: 'footer' },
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
