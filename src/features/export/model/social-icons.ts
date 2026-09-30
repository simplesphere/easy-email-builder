import type { SocialPlatform } from '@features/editor';

/**
 * Short text marks drawn inside coloured circles. Text renders in every email
 * client, unlike SVG (stripped by Gmail and Outlook) or icon fonts.
 */
export const SOCIAL_GLYPHS: Record<SocialPlatform, string> = {
  twitter: 'X',
  facebook: 'f',
  instagram: 'IG',
  linkedin: 'in',
  youtube: 'YT',
  github: 'GH',
};

export const SOCIAL_NAMES: Record<SocialPlatform, string> = {
  twitter: 'X',
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  github: 'GitHub',
};
