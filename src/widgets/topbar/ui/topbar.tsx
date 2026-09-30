import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Code,
  Download,
  Eye,
  FileText,
  HelpCircle,
  Loader,
  Monitor,
  MoreVertical,
  Redo2,
  Send,
  Settings2,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEditor, useEditorActions } from '@features/editor';
import type { Device } from '@features/editor';
import { TEMPLATES } from '@features/templates';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { Button, IconButton, Popover } from '@shared/ui';
import type { MenuItemProps, TopbarProps } from '../model/types';

const DEVICES: ReadonlyArray<{ value: Device; icon: LucideIcon }> = [
  { value: 'desktop', icon: Monitor },
  { value: 'tablet', icon: Tablet },
  { value: 'mobile', icon: Smartphone },
];

function MenuItem({ icon: Icon, label, onClick }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-secondary-foreground hover:bg-muted"
    >
      <Icon size={16} /> {label}
    </button>
  );
}

export function Topbar(props: TopbarProps) {
  const t = useTranslations('topbar');
  const ttpl = useTranslations('templates');
  const tp = useTranslations('popovers');
  const { state, ui, dispatch, canUndo, canRedo } = useEditor();
  const actions = useEditorActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const templatesBtnRef = useRef<HTMLButtonElement>(null);
  const closeTemplates = useCallback(() => setTemplatesOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  const runMenu = (fn: () => void) => () => {
    setMenuOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-50 flex h-[60px] items-center justify-between border-b border-border bg-card px-5 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-xs font-bold text-primary-foreground">
          {'</>'}
        </div>
        <input
          aria-label={t('titlePlaceholder')}
          className="min-w-[200px] rounded-md bg-transparent px-2 py-1 text-[15px] font-semibold outline-none hover:bg-muted focus:bg-muted"
          value={state.document.title}
          placeholder={t('untitled')}
          onChange={(event) => dispatch({ type: 'document/title', title: event.target.value })}
        />
      </div>
      <div className="flex items-center gap-1">
        <span
          role="status"
          className={cn(
            'mr-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
            ui.saveStatus === 'saving'
              ? 'border-border bg-muted text-muted-foreground'
              : 'border-success/25 bg-success/10 text-success',
          )}
        >
          {ui.saveStatus === 'saving' ? (
            <Loader size={12} className="animate-spin" />
          ) : (
            <Check size={12} strokeWidth={2.5} />
          )}
          {ui.saveStatus === 'saving' ? t('saving') : t('saved')}
        </span>
        <IconButton label={t('undo')} disabled={!canUndo} onClick={actions.undo}>
          <Undo2 size={18} />
        </IconButton>
        <IconButton label={t('redo')} disabled={!canRedo} onClick={actions.redo}>
          <Redo2 size={18} />
        </IconButton>
        <div className="mx-1.5 h-5 w-px bg-border" />
        <div className="flex gap-0.5 rounded-lg bg-muted p-[3px]" role="radiogroup">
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
        <div className="mx-1.5 h-5 w-px bg-border" />
        <Button icon={<Eye size={16} />} onClick={props.onPreview}>
          {t('preview')}
        </Button>
        <IconButton
          ref={templatesBtnRef}
          label={t('templates')}
          onClick={() => setTemplatesOpen((open) => !open)}
        >
          <FileText size={18} />
        </IconButton>
        <IconButton
          label={t('settings')}
          active={!ui.selectedId}
          onClick={() => actions.select(null)}
        >
          <Settings2 size={18} />
        </IconButton>
        <div className="relative" ref={menuRef}>
          <IconButton
            label={t('more')}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MoreVertical size={18} />
          </IconButton>
          {menuOpen && (
            <div
              role="menu"
              className="absolute top-[calc(100%+8px)] right-0 z-[100] min-w-[220px] rounded-[10px] border border-border bg-popover p-1.5 shadow-menu"
            >
              <MenuItem icon={Code} label={t('viewSource')} onClick={runMenu(props.onViewSource)} />
              <MenuItem icon={Download} label={t('exportHtml')} onClick={runMenu(props.onExport)} />
              <MenuItem icon={Send} label={t('sendTest')} onClick={runMenu(props.onSendTest)} />
              <div className="mx-1 my-1.5 h-px bg-border" />
              <MenuItem icon={Trash2} label={t('clearCanvas')} onClick={runMenu(props.onClear)} />
              <MenuItem icon={HelpCircle} label={t('help')} onClick={runMenu(props.onHelp)} />
            </div>
          )}
        </div>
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
            <div className="mb-0.5 text-[13px] font-semibold">{ttpl(template.titleKey)}</div>
            <div className="text-[11px] text-muted-foreground">{ttpl(template.descKey)}</div>
          </button>
        ))}
      </Popover>
    </header>
  );
}
