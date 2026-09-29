import type {
  Block,
  BlockBase,
  BoxSpacing,
  ButtonBlock,
  ContainerBlock,
  DividerBlock,
  EmailDocument,
  FooterBlock,
  ImageBlock,
  ProductBlock,
  QuoteBlock,
  MenuBlock,
  RichTextBlock,
  SocialBlock,
  SpacerBlock,
  VideoBlock,
} from '@features/editor';
import { escapeHtml, safeUrl, sanitizeRichHtml, stripMergeTagChips } from '@shared/lib/html';
import { SOCIAL_ICON_SVG } from './social-icons';

/**
 * Escapes a style value so document data can never close the surrounding
 * attribute or open a new declaration block.
 */
function css(value: string | number): string {
  return escapeHtml(String(value).replace(/[;{}\\]|expression\s*\(/gi, ''));
}

function cssUrl(url: string): string {
  return escapeHtml(url.replace(/["'()\\\s]/g, encodeURIComponent));
}

function href(url: string): string {
  return escapeHtml(safeUrl(url));
}

const PREHEADER_FILLER = '&#847;&zwnj;&nbsp;'.repeat(60);

function px(spacing: BoxSpacing): string {
  return `${css(spacing.top)}px ${css(spacing.right)}px ${css(spacing.bottom)}px ${css(spacing.left)}px`;
}

function wrapperStyle(block: BlockBase): string {
  const parts = [`padding:${px(block.padding)}`, `margin:${px(block.margin)}`];
  if (block.background.mode === 'color')
    parts.push(`background-color:${css(block.background.color)}`);
  if (block.background.mode === 'image' && block.background.image) {
    parts.push(
      `background-image:url("${cssUrl(block.background.image)}")`,
      `background-size:${css(block.background.size)}`,
      `background-position:${css(block.background.position)}`,
      'background-repeat:no-repeat',
    );
  }
  return parts.join(';');
}

function wrapperAttrs(block: BlockBase): string {
  const classes = [block.customClass, block.hideOnMobile ? 'hide-mobile' : '']
    .filter(Boolean)
    .join(' ');
  const attrs = [`style="${wrapperStyle(block)}"`];
  if (classes) attrs.push(`class="${escapeHtml(classes)}"`);
  if (block.conditions.length) {
    attrs.push(`data-conditions="${escapeHtml(JSON.stringify(block.conditions))}"`);
  }
  return attrs.join(' ');
}

/**
 * Email clients paint unstyled links in their own blue, so inline the colour
 * the canvas shows (links inherit the block's text colour there).
 */
function linkStyled(html: string, color: string): string {
  return html.replace(
    /<a (?![^>]*style=)/g,
    `<a style="color:${css(color)};text-decoration:underline" `,
  );
}

function richText(block: RichTextBlock): string {
  const tag = block.type === 'heading' ? 'h2' : 'div';
  const style = `margin:0;text-align:${css(block.align)};font-size:${css(block.fontSize)}px;color:${css(block.color)};font-family:${css(block.fontFamily)};line-height:${block.type === 'heading' ? 1.3 : 1.6};font-weight:${block.type === 'heading' ? 700 : 400}`;
  return `<${tag} style="${style}">${linkStyled(stripMergeTagChips(sanitizeRichHtml(block.html)), block.color)}</${tag}>`;
}

function button(block: ButtonBlock): string {
  const display =
    block.width === 'full' ? 'display:block;width:100%;text-align:center' : 'display:inline-block';
  const style = `${display};padding:14px 28px;border-radius:${css(block.radius)}px;font-weight:600;text-decoration:none;background:${css(block.backgroundColor)};color:${css(block.color)}`;
  return `<div style="text-align:${css(block.align)}"><a href="${href(block.url)}" style="${style}">${escapeHtml(block.text)}</a></div>`;
}

function image(block: ImageBlock): string {
  if (!block.src) return '';
  const img = `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" style="width:${css(block.width)}%;border-radius:${css(block.radius)}px;display:inline-block;max-width:100%" />`;
  const inner = block.link ? `<a href="${href(block.link)}">${img}</a>` : img;
  return `<div style="text-align:${css(block.align)}">${inner}</div>`;
}

function video(block: VideoBlock): string {
  return `<a href="${href(block.url)}" style="display:block;text-decoration:none;position:relative"><img src="${escapeHtml(block.thumbnail)}" alt="Video" style="width:100%;border-radius:8px;display:block" /></a>`;
}

function social(block: SocialBlock): string {
  const links = block.links
    .map(
      (link) =>
        `<a href="${href(link.url)}" style="display:inline-block;width:36px;height:36px;line-height:36px;text-align:center;border-radius:50%;background:${css(block.iconBackground)};color:${css(block.iconColor)};margin:0 6px;text-decoration:none">${SOCIAL_ICON_SVG[link.platform] ?? ''}</a>`,
    )
    .join('');
  return `<div style="text-align:center">${links}</div>`;
}

function menu(block: MenuBlock): string {
  const items = block.items
    .map(
      (item) =>
        `<a href="${href(item.url)}" style="color:${css(block.color)};text-decoration:none;font-size:14px;font-weight:500;margin:0 12px">${escapeHtml(item.text)}</a>`,
    )
    .join('');
  return `<div style="text-align:center;padding:8px 0">${items}</div>`;
}

function divider(block: DividerBlock): string {
  return `<hr style="border:none;border-top:${css(block.thickness)}px ${css(block.style)} ${css(block.color)};margin:8px 0" />`;
}

function spacer(block: SpacerBlock): string {
  return `<div style="height:${css(block.height)}px;line-height:${css(block.height)}px;font-size:1px">&nbsp;</div>`;
}

function container(block: ContainerBlock): string {
  const columns = block.columns
    .map(
      (column) =>
        `<td class="eb-col" valign="top" style="width:${css(column.width)}%;padding:0 ${css(block.gap / 2)}px">${renderBlocks(column.blocks)}</td>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>${columns}</tr></table>`;
}

function product(block: ProductBlock): string {
  const image = block.image
    ? `<img src="${escapeHtml(block.image)}" alt="${escapeHtml(block.title)}" style="width:100%;border-radius:8px;display:block" />`
    : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;color:${css(block.textColor)}"><tr><td valign="top" style="width:40%;padding-right:16px">${image}</td><td valign="top"><div style="font-size:18px;font-weight:700;margin-bottom:6px">${escapeHtml(block.title)}</div><div style="font-size:14px;line-height:1.6;margin-bottom:8px">${escapeHtml(block.description)}</div><div style="font-size:16px;font-weight:600;color:${css(block.accentColor)};margin-bottom:10px">${escapeHtml(block.price)}</div><a href="${href(block.url)}" style="display:inline-block;padding:8px 16px;border-radius:6px;background:${css(block.accentColor)};color:#ffffff;font-size:14px;font-weight:600;text-decoration:none">${escapeHtml(block.buttonText)}</a></td></tr></table>`;
}

function quote(block: QuoteBlock): string {
  const avatar = block.avatar
    ? `<img src="${escapeHtml(block.avatar)}" alt="${escapeHtml(block.author)}" style="width:36px;height:36px;border-radius:50%;vertical-align:middle;margin-right:10px" />`
    : '';
  return `<blockquote style="margin:0;padding-left:16px;border-left:4px solid ${css(block.accentColor)};color:${css(block.textColor)}"><p style="margin:0 0 12px;font-size:16px;line-height:1.6;font-style:italic">${escapeHtml(block.text)}</p><div style="font-size:14px">${avatar}<span style="font-weight:600">${escapeHtml(block.author)}</span>${block.role ? `<span style="opacity:0.7">, ${escapeHtml(block.role)}</span>` : ''}</div></blockquote>`;
}

function footer(block: FooterBlock): string {
  const link = (text: string, url: string) =>
    `<a href="${url}" style="color:${css(block.linkColor)};text-decoration:underline;margin:0 6px">${escapeHtml(text)}</a>`;
  return `<div style="text-align:center;color:${css(block.color)};font-size:${css(block.fontSize)}px;line-height:1.6"><div style="font-weight:600">${escapeHtml(block.company)}</div><div>${escapeHtml(block.address)}</div>${block.note ? `<div style="margin-top:8px">${escapeHtml(block.note)}</div>` : ''}<div style="margin-top:8px">${link(block.unsubscribeText, '{{unsubscribeUrl}}')}${link(block.viewInBrowserText, '{{viewInBrowserUrl}}')}</div></div>`;
}

function renderInner(block: Block): string {
  switch (block.type) {
    case 'heading':
    case 'text':
      return richText(block);
    case 'button':
      return button(block);
    case 'image':
      return image(block);
    case 'video':
      return video(block);
    case 'social':
      return social(block);
    case 'menu':
      return menu(block);
    case 'divider':
      return divider(block);
    case 'spacer':
      return spacer(block);
    case 'html':
      return block.code;
    case 'container':
      return container(block);
    case 'product':
      return product(block);
    case 'quote':
      return quote(block);
    case 'footer':
      return footer(block);
  }
}

/**
 * Renders a block list to inline-styled HTML suitable for email clients.
 */
export function renderBlocks(blocks: Block[]): string {
  return blocks
    .map((block) => `<div ${wrapperAttrs(block)}>${renderInner(block)}</div>`)
    .join('\n');
}

/**
 * Renders the email body fragment shown in preview and source views.
 */
export function renderEmailBody(document: EmailDocument): string {
  return renderBlocks(document.blocks);
}

/**
 * Wraps the body in a complete HTML document for download.
 */
export function renderEmailDocument(document: EmailDocument): string {
  const { settings, brandKit } = document;
  const title = escapeHtml(settings.subject || document.title || 'Email');
  const preheader = settings.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${escapeHtml(settings.preheader)}${PREHEADER_FILLER}</div>`
    : '';
  const width = css(settings.width);
  return [
    '<!DOCTYPE html>',
    '<html lang="en" xmlns="http://www.w3.org/1999/xhtml">',
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no,address=no,email=no,date=no">',
    `<title>${title}</title>`,
    `<style>@media (max-width:${width}px){.hide-mobile{display:none !important}.eb-col{display:block !important;width:100% !important;padding:0 !important}.eb-shell{padding:12px !important}}</style>`,
    '</head>',
    `<body style="background:${css(settings.pageBg)};margin:0;padding:0;font-family:${css(brandKit.bodyFont)}">`,
    preheader,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:${css(settings.pageBg)}"><tr><td align="center" class="eb-shell" style="padding:24px">`,
    `<table role="presentation" width="${width}" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:${width}px"><tr><td style="background:${css(settings.bgColor)};padding:24px;border-radius:12px;text-align:left">`,
    renderEmailBody(document),
    '</td></tr></table>',
    '</td></tr></table>',
    '</body>',
    '</html>',
  ].join('\n');
}
