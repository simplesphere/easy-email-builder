import { useCallback, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Download,
  Eye,
  FileText,
  HelpCircle,
  Loader,
  Monitor,
  MoreVertical,
  PenLine,
  Pencil,
  Redo2,
  Send,
  Settings2,
  Smartphone,
  Sparkles,
  SpellCheck,
  Tablet,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEditor, useEditorActions } from '@features/editor';
import type { Device, EditorView } from '@features/editor';
import { TEMPLATES } from '@features/templates';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { Button, IconButton, Popover } from '@shared/ui';
import type { MenuItemProps, TopbarProps } from '../model/types';
import { Dropdown } from './dropdown';

const DEVICES: ReadonlyArray<{ value: Device; icon: LucideIcon }> = [
  { value: 'desktop', icon: Monitor },
  { value: 'tablet', icon: Tablet },
  { value: 'mobile', icon: Smartphone },
];

const VIEWS: ReadonlyArray<{ value: EditorView; icon: LucideIcon }> = [
  { value: 'design', icon: Pencil },
  { value: 'code', icon: Code2 },
];

function MenuItem({ icon: Icon, label, hint, onClick }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-secondary-foreground hover:bg-muted"
    >
      <Icon size={16} aria-hidden className="shrink-0" />
      <span className="min-w-0">
        <span className="block">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </button>
  );
}

const dividerClass = 'mx-1.5 h-5 w-px shrink-0 bg-border';
const segmentClass = 'flex gap-0.5 rounded-lg bg-muted p-[3px]';

export function Topbar(props: TopbarProps) {
  const t = useTranslations('topbar');
  const ta = useTranslations('ai');
  const ttpl = useTranslations('templates');
  const tp = useTranslations('popovers');
  const { state, ui, setUi, dispatch, canUndo, canRedo } = useEditor();
  const actions = useEditorActions();
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const templatesBtnRef = useRef<HTMLButtonElement>(null);
  const closeTemplates = useCallback(() => setTemplatesOpen(false), []);
  const openAi = (payload: string) => actions.openDialog({ name: 'ai', payload });

  return (
    <header className="sticky top-0 z-50 grid h-[60px] shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-border bg-card px-5">
      <div className="flex min-w-0 items-center gap-3">
        <div
          aria-hidden
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-bold text-primary-foreground"
        >
          {'</>'}
        </div>
        <input
          aria-label={t('titlePlaceholder')}
          className="w-full max-w-[240px] min-w-0 rounded-md bg-transparent px-2 py-1 text-base font-semibold outline-none hover:bg-muted focus:bg-muted focus-visible:ring-2 focus-visible:ring-primary"
          value={state.document.title}
          placeholder={t('untitled')}
          onChange={(event) => dispatch({ type: 'document/title', title: event.target.value })}
        />
      </div>
      <div className="flex items-center gap-1">
        <span
          role="status"
          className={cn(
            'mr-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
            ui.saveStatus === 'saving'
              ? 'border-border bg-muted text-muted-foreground'
              : 'border-success/30 bg-success/10 text-success-strong',
          )}
        >
          {ui.saveStatus === 'saving' ? (
            <Loader size={12} aria-hidden className="animate-spin" />
          ) : (
            <Check size={12} aria-hidden strokeWidth={2.5} />
          )}
          {ui.saveStatus === 'saving' ? t('saving') : t('saved')}
        </span>
        <IconButton label={t('undo')} disabled={!canUndo} onClick={actions.undo}>
          <Undo2 size={18} />
        </IconButton>
        <IconButton label={t('redo')} disabled={!canRedo} onClick={actions.redo}>
          <Redo2 size={18} />
        </IconButton>
        <div className={dividerClass} />
        <div className={segmentClass} role="radiogroup" aria-label={t('device')}>
          {DEVICES.map(({ value, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={ui.device === value}
              aria-label={t(value)}
              data-tooltip={t(value)}
              onClick={() => actions.setDevice(value)}
              className={cn(
                'flex h-7 w-8 items-center justify-center rounded-[5px] text-muted-foreground',
                ui.device === value && 'bg-card text-primary shadow-sm',
              )}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
        <div className={dividerClass} />
        <Dropdown
          label={ta('menu')}
          trigger={
            <>
              <Sparkles size={15} aria-hidden /> {ta('menu')}
            </>
          }
          triggerClassName="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary-muted bg-primary-soft px-3 text-sm font-semibold text-primary transition-colors hover:border-primary"
        >
          {(close) => (
            <>
              <MenuItem
                icon={Sparkles}
                label={ta('menuGenerate')}
                hint={ta('menuGenerateHint')}
                onClick={close(() => openAi('generate'))}
              />
              <MenuItem
                icon={SpellCheck}
                label={ta('menuProofread')}
                hint={ta('menuProofreadHint')}
                onClick={close(() => openAi('proofread'))}
              />
              <MenuItem
                icon={PenLine}
                label={ta('menuRewrite')}
                hint={ta('menuRewriteHint')}
                onClick={close(() => openAi('rewrite'))}
              />
            </>
          )}
        </Dropdown>
      </div>
      <div className="flex items-center justify-end gap-1">
        <div className={segmentClass} role="radiogroup" aria-label={t('view')}>
          {VIEWS.map(({ value, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={ui.view === value}
              onClick={() => setUi((prev) => ({ ...prev, view: value }))}
              className={cn(
                'flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium text-muted-foreground',
                ui.view === value && 'bg-card text-primary shadow-sm',
              )}
            >
              <Icon size={14} aria-hidden /> {t(value)}
            </button>
          ))}
        </div>
        <div className={dividerClass} />
        <Button icon={<Eye size={16} aria-hidden />} onClick={props.onPreview}>
          {t('preview')}
        </Button>
        <IconButton
          ref={templatesBtnRef}
          label={t('templates')}
          aria-haspopup="dialog"
          aria-expanded={templatesOpen}
          onClick={() => setTemplatesOpen((open) => !open)}
        >
          <FileText size={18} />
        </IconButton>
        <IconButton
          label={t('settings')}
          active={!ui.selectedId && ui.settingsOpen}
          aria-pressed={!ui.selectedId && ui.settingsOpen}
          onClick={() =>
            setUi((prev) =>
              prev.selectedId
                ? { ...prev, selectedId: null, settingsOpen: true }
                : { ...prev, settingsOpen: !prev.settingsOpen },
            )
          }
        >
          <Settings2 size={18} />
        </IconButton>
        <Dropdown
          label={t('more')}
          align="right"
          trigger={<MoreVertical size={18} />}
          triggerClassName="inline-flex h-9 w-9 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-muted"
        >
          {(close) => (
            <>
              <MenuItem icon={Download} label={t('exportHtml')} onClick={close(props.onExport)} />
              <MenuItem icon={Send} label={t('sendTest')} onClick={close(props.onSendTest)} />
              <div className="mx-1 my-1.5 h-px bg-border" />
              <MenuItem icon={Trash2} label={t('clearCanvas')} onClick={close(props.onClear)} />
              <MenuItem icon={HelpCircle} label={t('help')} onClick={close(props.onHelp)} />
            </>
          )}
        </Dropdown>
      </div>
      <Popover
        open={templatesOpen}
        onClose={closeTemplates}
        anchorRef={templatesBtnRef}
        side="below"
        title={tp('templatesTitle')}
      >
        {TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => {
              closeTemplates();
              props.onApplyTemplate(template.id);
            }}
            className="mb-1.5 block w-full rounded-[10px] border border-border bg-card p-3 text-left transition-colors hover:border-primary hover:bg-primary-soft"
          >
            <div className="mb-0.5 text-sm font-semibold">{ttpl(template.titleKey)}</div>
            <div className="text-xs text-muted-foreground">{ttpl(template.descKey)}</div>
          </button>
        ))}
      </Popover>
    </header>
  );
}
