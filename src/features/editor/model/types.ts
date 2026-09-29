export type BlockType =
  | 'container'
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'video'
  | 'social'
  | 'menu'
  | 'divider'
  | 'spacer'
  | 'html'
  | 'product'
  | 'quote'
  | 'footer';

export type Align = 'left' | 'center' | 'right';
export type TextAlign = Align | 'justify';
export type Device = 'desktop' | 'tablet' | 'mobile';
export type BgMode = 'color' | 'image' | 'none';
export type BgSize = 'cover' | 'contain' | 'auto';
export type BgPosition = 'center' | 'top' | 'bottom' | 'left' | 'right';
export type ConditionOp = 'eq' | 'ne' | 'contains' | 'exists';
export type SocialPlatform =
  'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'github';
export type DividerStyle = 'solid' | 'dashed' | 'dotted';
export type ButtonWidth = 'auto' | 'full';

export interface BoxSpacing {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface BlockBackground {
  mode: BgMode;
  color: string;
  image: string;
  size: BgSize;
  position: BgPosition;
}

export interface DisplayCondition {
  field: string;
  op: ConditionOp;
  value: string;
}

export interface BlockBase {
  id: string;
  type: BlockType;
  padding: BoxSpacing;
  margin: BoxSpacing;
  background: BlockBackground;
  hideOnMobile: boolean;
  conditions: DisplayCondition[];
  customClass: string;
}

export interface RichTextBlock extends BlockBase {
  type: 'heading' | 'text';
  html: string;
  align: TextAlign;
  fontSize: number;
  color: string;
  fontFamily: string;
}

export interface ButtonBlock extends BlockBase {
  type: 'button';
  text: string;
  url: string;
  align: Align;
  backgroundColor: string;
  color: string;
  radius: number;
  width: ButtonWidth;
}

export interface ImageBlock extends BlockBase {
  type: 'image';
  src: string;
  alt: string;
  link: string;
  width: number;
  align: Align;
  radius: number;
}

export interface VideoBlock extends BlockBase {
  type: 'video';
  url: string;
  thumbnail: string;
}

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

export interface SocialBlock extends BlockBase {
  type: 'social';
  links: SocialLink[];
  iconBackground: string;
  iconColor: string;
}

export interface MenuItem {
  text: string;
  url: string;
}

export interface MenuBlock extends BlockBase {
  type: 'menu';
  items: MenuItem[];
  color: string;
}

export interface DividerBlock extends BlockBase {
  type: 'divider';
  color: string;
  thickness: number;
  style: DividerStyle;
}

export interface SpacerBlock extends BlockBase {
  type: 'spacer';
  height: number;
}

export interface HtmlBlock extends BlockBase {
  type: 'html';
  code: string;
}

export interface ProductBlock extends BlockBase {
  type: 'product';
  image: string;
  title: string;
  description: string;
  price: string;
  buttonText: string;
  url: string;
  accentColor: string;
  textColor: string;
}

export interface QuoteBlock extends BlockBase {
  type: 'quote';
  text: string;
  author: string;
  role: string;
  avatar: string;
  accentColor: string;
  textColor: string;
}

export interface FooterBlock extends BlockBase {
  type: 'footer';
  company: string;
  address: string;
  note: string;
  unsubscribeText: string;
  viewInBrowserText: string;
  color: string;
  linkColor: string;
  fontSize: number;
}

export interface Column {
  id: string;
  width: number;
  blocks: Block[];
}

export interface ContainerBlock extends BlockBase {
  type: 'container';
  columns: Column[];
  gap: number;
}

export type Block =
  | RichTextBlock
  | ButtonBlock
  | ImageBlock
  | VideoBlock
  | SocialBlock
  | MenuBlock
  | DividerBlock
  | SpacerBlock
  | HtmlBlock
  | ProductBlock
  | QuoteBlock
  | FooterBlock
  | ContainerBlock;

export type BlockOfType<T extends BlockType> = Extract<Block, { type: T }>;

export interface CustomField {
  key: string;
  label: string;
}

export interface EmailSettings {
  fromName: string;
  fromEmail: string;
  subject: string;
  preheader: string;
  width: number;
  bgColor: string;
  pageBg: string;
  customFields: CustomField[];
}

export interface BrandKit {
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  headingColor: string;
  linkColor: string;
  bodyFont: string;
  headingFont: string;
  headingSize: number;
  bodySize: number;
  buttonRadius: number;
  palette: string[];
}

export interface EmailDocument {
  title: string;
  blocks: Block[];
  settings: EmailSettings;
  brandKit: BrandKit;
}

export interface SavedBlock {
  id: string;
  name: string;
  type: BlockType;
  block: Block;
}

/**
 * Where a block lives: the root list or a column of a container.
 */
export type ParentRef =
  { kind: 'root' } | { kind: 'column'; containerId: string; columnId: string };

export interface DropTarget {
  parent: ParentRef;
  index: number;
}

export type DragPayload =
  | { kind: 'tool'; tool: BlockType }
  | { kind: 'block'; blockId: string }
  | { kind: 'saved'; savedId: string };

export type EditorAction =
  | { type: 'document/replace'; document: EmailDocument; recordHistory?: boolean }
  | { type: 'document/title'; title: string }
  | { type: 'blocks/insert'; block: Block; target: DropTarget }
  | { type: 'blocks/replaceAll'; blocks: Block[] }
  | { type: 'blocks/update'; id: string; patch: Partial<Block>; skipHistory?: boolean }
  | { type: 'blocks/move'; id: string; target: DropTarget }
  | { type: 'blocks/shift'; id: string; direction: -1 | 1 }
  | { type: 'blocks/duplicate'; id: string }
  | { type: 'blocks/delete'; id: string }
  | { type: 'blocks/clear' }
  | { type: 'settings/update'; patch: Partial<EmailSettings> }
  | { type: 'brand/update'; patch: Partial<BrandKit> }
  | { type: 'history/checkpoint' }
  | { type: 'history/undo' }
  | { type: 'history/redo' };

export interface EditorHistory {
  past: EmailDocument[];
  future: EmailDocument[];
  coalesceKey?: string;
}

export interface EditorState {
  document: EmailDocument;
  history: EditorHistory;
}

export type PropsTab = 'content' | 'style' | 'advanced';
export type SettingsTab = 'email' | 'brand' | 'layout';
export type RightPanel = 'none' | 'props' | 'settings';

export interface ActiveDialog {
  name:
    | 'container'
    | 'button'
    | 'image'
    | 'video'
    | 'spacer'
    | 'html'
    | 'merge'
    | 'preview'
    | 'source'
    | 'confirmClear'
    | 'confirmTemplate'
    | 'saveBlock'
    | 'palette'
    | 'link'
    | 'ai';
  target?: DropTarget;
  payload?: string;
  index?: number;
}

export interface UiState {
  selectedId: string | null;
  device: Device;
  rightPanel: RightPanel;
  propsTab: PropsTab;
  settingsTab: SettingsTab;
  dialog: ActiveDialog | null;
  saveStatus: 'saved' | 'saving';
}

export interface EditorContextValue {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  ui: UiState;
  setUi: React.Dispatch<React.SetStateAction<UiState>>;
  savedBlocks: SavedBlock[];
  setSavedBlocks: React.Dispatch<React.SetStateAction<SavedBlock[]>>;
  editableRef: React.MutableRefObject<HTMLElement | null>;
  canUndo: boolean;
  canRedo: boolean;
}

export interface EditorProviderProps {
  children: React.ReactNode;
  initialDocument?: Partial<EmailDocument>;
  storageKey?: string | null;
  onChange?: (document: EmailDocument) => void;
}

export interface PersistedState {
  document: EmailDocument;
  savedBlocks: SavedBlock[];
}
