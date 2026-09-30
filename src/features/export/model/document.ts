import type { EmailDocument } from '@features/editor';
import { escapeHtml } from '@shared/lib/html';
import { css, renderBlocks } from './serialize';
import type { DocumentRenderOptions } from './types';

const SHELL_PADDING = 24;
const PREHEADER_FILLER = '&#847;&zwnj;&nbsp;'.repeat(60);
export const BODY_START = '<!--eb:body-->';
export const BODY_END = '<!--/eb:body-->';

function headStyles(width: number): string {
  return [
    'body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}',
    'table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}',
    'img{-ms-interpolation-mode:bicubic;border:0;outline:none;text-decoration:none}',
    'body{margin:0 !important;padding:0 !important;width:100% !important}',
    'a[x-apple-data-detectors]{color:inherit !important;text-decoration:none !important;font-size:inherit !important;font-family:inherit !important;font-weight:inherit !important;line-height:inherit !important}',
    'u + #body a{color:inherit;text-decoration:none;font-size:inherit;font-family:inherit;font-weight:inherit;line-height:inherit}',
    '#MessageViewBody a{color:inherit;text-decoration:none;font-size:inherit;font-family:inherit;font-weight:inherit;line-height:inherit}',
    `@media only screen and (max-width:${width}px){.eb-col{max-width:100% !important;display:block !important}.hide-mobile{display:none !important;max-height:0 !important;overflow:hidden !important;mso-hide:all !important}.eb-shell{padding:12px !important}.eb-card{padding:16px !important}}`,
  ].join('\n');
}

const MSO_SETTINGS =
  '<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->';

/**
 * Renders the email body fragment: the block list laid out for the document's
 * content width.
 */
export function renderEmailBody(document: EmailDocument, options: DocumentRenderOptions = {}) {
  return renderBlocks(document.blocks, {
    width: document.settings.width - SHELL_PADDING * 2,
    markers: options.markers ?? false,
  });
}

/**
 * Wraps the body in a complete, client-hardened HTML document: MSO settings,
 * client resets, a hidden preheader, an Outlook ghost table for the fixed
 * width, and `role="article"` for screen readers.
 */
export function renderEmailDocument(
  document: EmailDocument,
  options: DocumentRenderOptions = {},
): string {
  const { settings, brandKit } = document;
  const title = escapeHtml(settings.subject || document.title || 'Email');
  const width = Math.round(settings.width);
  const preheader = settings.preheader
    ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${escapeHtml(settings.preheader)}${PREHEADER_FILLER}</div>`
    : '';
  const body = renderEmailBody(document, options);
  return [
    '<!DOCTYPE html>',
    '<html lang="en" dir="ltr" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta http-equiv="X-UA-Compatible" content="IE=edge">',
    '<meta name="x-apple-disable-message-reformatting">',
    '<meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">',
    '<meta name="color-scheme" content="light">',
    '<meta name="supported-color-schemes" content="light">',
    `<title>${title}</title>`,
    MSO_SETTINGS,
    `<style>\n${headStyles(width)}\n</style>`,
    '</head>',
    `<body id="body" style="margin:0;padding:0;word-spacing:normal;background-color:${css(settings.pageBg)}">`,
    `<div role="article" aria-roledescription="email" aria-label="${title}" lang="en" dir="ltr" style="font-size:medium;font-size:max(16px,1rem)">`,
    preheader,
    `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="${css(settings.pageBg)}" style="border-collapse:collapse;background-color:${css(settings.pageBg)}"><tr><td align="center" class="eb-shell" style="padding:${SHELL_PADDING}px">`,
    `<!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${width}" align="center"><tr><td><![endif]-->`,
    `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" align="center" style="border-collapse:collapse;width:100%;max-width:${width}px;margin:0 auto"><tr><td class="eb-card" bgcolor="${css(settings.bgColor)}" style="background-color:${css(settings.bgColor)};padding:${SHELL_PADDING}px;border-radius:12px;text-align:left;font-family:${css(brandKit.bodyFont)}">`,
    options.markers ? BODY_START : '',
    body,
    options.markers ? BODY_END : '',
    '</td></tr></table>',
    '<!--[if mso]></td></tr></table><![endif]-->',
    '</td></tr></table>',
    '</div>',
    '</body>',
    '</html>',
  ]
    .filter(Boolean)
    .join('\n');
}
