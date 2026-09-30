import type {
  Align,
  Block,
  BlockBase,
  BoxSpacing,
  ButtonBlock,
  ContainerBlock,
  DividerBlock,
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
import {
  escapeHtml,
  safeUrl,
  sanitizeEmailHtml,
  sanitizeRichHtml,
  stripMergeTagChips,
} from '@shared/lib/html';
import { SOCIAL_GLYPHS, SOCIAL_NAMES } from './social-icons';
import type { RenderContext } from './types';

const TABLE_ATTRS = 'role="presentation" border="0" cellpadding="0" cellspacing="0"';
const TABLE_STYLE = 'border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt';
const SAFE_FONT = 'Arial, Helvetica, sans-serif';
const DEFAULT_CONTENT_WIDTH = 552;

/**
 * Escapes a style value so document data can never close the surrounding
 * attribute or open a new declaration block.
 */
export function css(value: string | number): string {
  return escapeHtml(String(value).replace(/[;{}\\]|expression\s*\(/gi, ''));
}

function cssUrl(url: string): string {
  return escapeHtml(url.replace(/["'()\\\s]/g, encodeURIComponent));
}

function href(url: string): string {
  return escapeHtml(safeUrl(url));
}

function px(spacing: BoxSpacing): string {
  return `${css(spacing.top)}px ${css(spacing.right)}px ${css(spacing.bottom)}px ${css(spacing.left)}px`;
}

function hasSpacing(spacing: BoxSpacing): boolean {
  return spacing.top + spacing.right + spacing.bottom + spacing.left > 0;
}

/**
 * Full-width presentation table with a single row. Every layout primitive is
 * a table so Outlook's Word engine lays it out like modern clients do.
 */
function row(cells: string, attrs = '', style = ''): string {
  return `<table ${TABLE_ATTRS} width="100%"${attrs ? ` ${attrs}` : ''} style="${TABLE_STYLE}${style ? `;${style}` : ''}"><tr>${cells}</tr></table>`;
}

function alignedCell(align: Align | 'justify', inner: string): string {
  const value = align === 'justify' ? 'left' : align;
  return row(`<td align="${css(value)}" style="text-align:${css(value)}">${inner}</td>`);
}

function backgroundParts(block: BlockBase): { style: string; attrs: string } {
  const { background } = block;
  if (background.mode === 'color') {
    return {
      style: `background-color:${css(background.color)}`,
      attrs: ` bgcolor="${css(background.color)}"`,
    };
  }
  if (background.mode === 'image' && background.image) {
    return {
      style: [
        `background-image:url("${cssUrl(background.image)}")`,
        `background-size:${css(background.size)}`,
        `background-position:${css(background.position)}`,
        'background-repeat:no-repeat',
      ].join(';'),
      attrs: ` background="${escapeHtml(safeUrl(background.image))}"`,
    };
  }
  return { style: '', attrs: '' };
}

function outerAttrs(block: BlockBase): string {
  const classes = [block.customClass, block.hideOnMobile ? 'hide-mobile' : '']
    .filter(Boolean)
    .join(' ');
  const attrs: string[] = [];
  if (classes) attrs.push(`class="${escapeHtml(classes)}"`);
  if (block.conditions.length) {
    attrs.push(`data-conditions="${escapeHtml(JSON.stringify(block.conditions))}"`);
  }
  return attrs.join(' ');
}

/**
 * Wraps rendered block content in its padding (and optional margin) tables.
 * The `eb-m` and `eb-p` cells let the code view read spacing back.
 */
function wrapBlock(block: BlockBase, inner: string, ctx: RenderContext): string {
  const bg = backgroundParts(block);
  const attrs = outerAttrs(block);
  const cell = `<td class="eb-p" style="padding:${px(block.padding)}${bg.style ? `;${bg.style}` : ''}"${bg.attrs}>${inner}</td>`;
  const html = hasSpacing(block.margin)
    ? row(`<td class="eb-m" style="padding:${px(block.margin)}">${row(cell)}</td>`, attrs)
    : row(cell, attrs);
  return ctx.markers ? `<!--eb:block ${block.id}-->${html}<!--/eb-->` : html;
}

function innerWidth(block: BlockBase, width: number): number {
  const horizontal =
    block.margin.left + block.margin.right + block.padding.left + block.padding.right;
  return Math.max(40, Math.floor(width - horizontal));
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
  const heading = block.type === 'heading';
  const tag = heading ? 'h2' : 'div';
  const lineHeight = Math.round(block.fontSize * (heading ? 1.3 : 1.6));
  const style = `margin:0;text-align:${css(block.align)};font-size:${css(block.fontSize)}px;color:${css(block.color)};font-family:${css(block.fontFamily)};line-height:${css(lineHeight)}px;mso-line-height-rule:exactly;font-weight:${heading ? 700 : 400}`;
  const content = linkStyled(stripMergeTagChips(sanitizeRichHtml(block.html)), block.color);
  return `<${tag} style="${style}" class="eb-text">${content}</${tag}>`;
}

/**
 * Bulletproof button: the cell carries the colour and Outlook padding, the
 * link carries the padding for every other client so the whole shape is
 * clickable.
 */
function bulletproofButton(input: {
  text: string;
  url: string;
  background: string;
  color: string;
  radius: number;
  padding: string;
  fontSize: number;
  full?: boolean;
  align?: Align;
  className?: string;
}): string {
  const link = `<a${input.className ? ` class="${input.className}"` : ''} href="${href(input.url)}" style="display:${input.full ? 'block' : 'inline-block'};padding:${input.padding};font-family:${SAFE_FONT};font-size:${css(input.fontSize)}px;font-weight:600;line-height:20px;color:${css(input.color)};text-decoration:none;border-radius:${css(input.radius)}px;mso-padding-alt:0">${escapeHtml(input.text)}</a>`;
  const placement = input.full ? ' width="100%"' : ` align="${css(input.align ?? 'left')}"`;
  const margin = input.full ? '' : `;${blockMargin(input.align ?? 'left')}`;
  return `<table ${TABLE_ATTRS}${placement} style="border-collapse:separate;mso-table-lspace:0pt;mso-table-rspace:0pt${margin}"><tr><td align="center" bgcolor="${css(input.background)}" style="border-radius:${css(input.radius)}px;background-color:${css(input.background)};mso-padding-alt:${input.padding}">${link}</td></tr></table>`;
}

function button(block: ButtonBlock): string {
  const full = block.width === 'full';
  const html = bulletproofButton({
    text: block.text,
    url: block.url,
    background: block.backgroundColor,
    color: block.color,
    radius: block.radius,
    padding: '14px 28px',
    fontSize: 15,
    full,
    align: block.align,
    className: 'eb-button',
  });
  return full ? html : alignedCell(block.align, html);
}

function blockMargin(align: Align): string {
  if (align === 'center') return 'margin:0 auto';
  if (align === 'right') return 'margin:0 0 0 auto';
  return 'margin:0';
}

function image(block: ImageBlock, width: number): string {
  if (!block.src) return '';
  const pixels = Math.round((width * block.width) / 100);
  const img = `<img class="eb-image" src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" width="${pixels}" style="display:block;width:100%;max-width:${pixels}px;height:auto;border:0;outline:none;text-decoration:none;border-radius:${css(block.radius)}px;${blockMargin(block.align)}" />`;
  const inner = block.link ? `<a href="${href(block.link)}">${img}</a>` : img;
  return alignedCell(block.align, inner);
}

function video(block: VideoBlock, width: number): string {
  const img = `<img class="eb-image" src="${escapeHtml(block.thumbnail)}" alt="Play video" width="${width}" style="display:block;width:100%;max-width:${width}px;height:auto;border:0;border-radius:8px" />`;
  return `<a href="${href(block.url)}" style="display:block;text-decoration:none">${img}</a>`;
}

function social(block: SocialBlock): string {
  const cells = block.links
    .map(
      (link, index) =>
        `${index ? '<td width="12" style="width:12px;font-size:0;line-height:0">&nbsp;</td>' : ''}<td width="36" height="36" align="center" valign="middle" bgcolor="${css(block.iconBackground)}" style="width:36px;height:36px;border-radius:18px;background-color:${css(block.iconBackground)}"><a href="${href(link.url)}" title="${SOCIAL_NAMES[link.platform]}" style="display:block;font-family:${SAFE_FONT};font-size:13px;font-weight:700;line-height:36px;color:${css(block.iconColor)};text-decoration:none">${SOCIAL_GLYPHS[link.platform]}</a></td>`,
    )
    .join('');
  return `<table ${TABLE_ATTRS} align="center" style="${TABLE_STYLE};margin:0 auto"><tr>${cells}</tr></table>`;
}

function menu(block: MenuBlock): string {
  const cells = block.items
    .map(
      (item) =>
        `<td style="padding:8px 12px"><a href="${href(item.url)}" style="font-family:${SAFE_FONT};font-size:14px;font-weight:600;color:${css(block.color)};text-decoration:none">${escapeHtml(item.text)}</a></td>`,
    )
    .join('');
  return `<table ${TABLE_ATTRS} align="center" style="${TABLE_STYLE};margin:0 auto"><tr>${cells}</tr></table>`;
}

function divider(block: DividerBlock): string {
  const line = row(
    `<td height="1" style="border-top:${css(block.thickness)}px ${css(block.style)} ${css(block.color)};font-size:1px;line-height:1px;mso-line-height-rule:exactly">&nbsp;</td>`,
  );
  return row(`<td style="padding:8px 0">${line}</td>`);
}

function spacer(block: SpacerBlock): string {
  return row(
    `<td height="${css(block.height)}" style="height:${css(block.height)}px;font-size:1px;line-height:${css(block.height)}px;mso-line-height-rule:exactly">&nbsp;</td>`,
  );
}

/**
 * Hybrid columns: inline-block divs that sit side by side when there is room
 * and stack on narrow screens without media queries, plus a ghost table that
 * gives Outlook fixed column widths.
 */
function container(block: ContainerBlock, width: number, ctx: RenderContext): string {
  const widths = block.columns.map((column) => Math.floor((width * column.width) / 100));
  const columns = block.columns
    .map((column, index) => {
      const columnWidth = widths[index]!;
      const inner = renderBlocks(column.blocks, {
        ...ctx,
        width: Math.max(40, columnWidth - block.gap),
      });
      const content = `<div class="eb-col" style="display:inline-block;vertical-align:top;width:100%;max-width:${columnWidth}px;font-size:14px">${row(`<td style="padding:0 ${css(block.gap / 2)}px">${inner}</td>`)}</div>`;
      const marked = ctx.markers ? `<!--eb:col ${column.id}-->${content}<!--/eb-->` : content;
      return `<!--[if mso]><td width="${columnWidth}" valign="top" style="width:${columnWidth}px"><![endif]-->${marked}<!--[if mso]></td><![endif]-->`;
    })
    .join('');
  return `<div class="eb-cols" style="font-size:0;text-align:left"><!--[if mso]><table ${TABLE_ATTRS} width="${width}"><tr><![endif]-->${columns}<!--[if mso]></tr></table><![endif]--></div>`;
}

function product(block: ProductBlock, width: number): string {
  const imageWidth = Math.floor(width * 0.4);
  const image = block.image
    ? `<img src="${escapeHtml(block.image)}" alt="${escapeHtml(block.title)}" width="${imageWidth}" style="display:block;width:100%;max-width:${imageWidth}px;height:auto;border:0;border-radius:8px" />`
    : '';
  const cta = bulletproofButton({
    text: block.buttonText,
    url: block.url,
    background: block.accentColor,
    color: '#ffffff',
    radius: 6,
    padding: '8px 16px',
    fontSize: 14,
  });
  const text = `font-family:${SAFE_FONT};color:${css(block.textColor)}`;
  return row(
    `<td width="${imageWidth}" valign="top" style="width:${imageWidth}px;padding-right:16px">${image}</td><td valign="top" style="${text}"><h3 style="margin:0 0 6px;font-size:18px;line-height:24px;font-weight:700">${escapeHtml(block.title)}</h3><p style="margin:0 0 8px;font-size:14px;line-height:22px">${escapeHtml(block.description)}</p><p style="margin:0 0 12px;font-size:16px;line-height:22px;font-weight:600;color:${css(block.accentColor)}">${escapeHtml(block.price)}</p>${cta}</td>`,
  );
}

function quote(block: QuoteBlock): string {
  const avatar = block.avatar
    ? `<img src="${escapeHtml(block.avatar)}" alt="" width="36" height="36" style="width:36px;height:36px;border-radius:18px;vertical-align:middle;margin-right:10px;border:0" />`
    : '';
  const role = block.role ? `<span style="opacity:0.7">, ${escapeHtml(block.role)}</span>` : '';
  return row(
    `<td style="border-left:4px solid ${css(block.accentColor)};padding:0 0 0 16px;font-family:${SAFE_FONT};color:${css(block.textColor)}"><blockquote style="margin:0"><p style="margin:0 0 12px;font-size:16px;line-height:26px;font-style:italic">${escapeHtml(block.text)}</p><p style="margin:0;font-size:14px;line-height:20px">${avatar}<strong>${escapeHtml(block.author)}</strong>${role}</p></blockquote></td>`,
  );
}

function footer(block: FooterBlock): string {
  const link = (text: string, url: string) =>
    `<a href="${url}" style="color:${css(block.linkColor)};text-decoration:underline;margin:0 6px">${escapeHtml(text)}</a>`;
  const line = (content: string, extra = '') =>
    `<p style="margin:0;${extra}font-size:${css(block.fontSize)}px;line-height:${css(Math.round(block.fontSize * 1.6))}px">${content}</p>`;
  return row(
    `<td align="center" style="text-align:center;font-family:${SAFE_FONT};color:${css(block.color)}">${line(escapeHtml(block.company), 'font-weight:600;')}${line(escapeHtml(block.address))}${block.note ? line(escapeHtml(block.note), 'padding-top:8px;') : ''}${line(`${link(block.unsubscribeText, '{{unsubscribeUrl}}')}${link(block.viewInBrowserText, '{{viewInBrowserUrl}}')}`, 'padding-top:8px;')}</td>`,
  );
}

function renderInner(block: Block, width: number, ctx: RenderContext): string {
  switch (block.type) {
    case 'heading':
    case 'text':
      return richText(block);
    case 'button':
      return button(block);
    case 'image':
      return image(block, width);
    case 'video':
      return video(block, width);
    case 'social':
      return social(block);
    case 'menu':
      return menu(block);
    case 'divider':
      return divider(block);
    case 'spacer':
      return spacer(block);
    case 'html':
      return sanitizeEmailHtml(block.code);
    case 'container':
      return container(block, width, ctx);
    case 'product':
      return product(block, width);
    case 'quote':
      return quote(block);
    case 'footer':
      return footer(block);
  }
}

function renderBlock(block: Block, ctx: RenderContext): string {
  return wrapBlock(block, renderInner(block, innerWidth(block, ctx.width), ctx), ctx);
}

/**
 * Renders a block list to table-based, inline-styled HTML that holds up in
 * Outlook, Gmail, Apple Mail and other clients.
 */
export function renderBlocks(
  blocks: Block[],
  ctx: RenderContext = { width: DEFAULT_CONTENT_WIDTH, markers: false },
): string {
  return blocks.map((block) => renderBlock(block, ctx)).join('\n');
}
