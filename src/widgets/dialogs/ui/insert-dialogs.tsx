import { useState } from 'react';
import {
  COLUMN_PRESETS,
  SPACER_MAX,
  SPACER_MIN,
  createButton,
  createContainer,
  createHtml,
  createImage,
  createSpacer,
  createVideo,
  useEditor,
} from '@features/editor';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { Button, FieldHelp, FieldLabel, Input, Modal, Textarea } from '@shared/ui';
import type { InsertDialogProps } from '../model/types';

function Footer({ onClose, onInsert }: { onClose: () => void; onInsert: () => void }) {
  const tc = useTranslations('common');
  return (
    <>
      <Button variant="secondary" onClick={onClose}>
        {tc('cancel')}
      </Button>
      <Button onClick={onInsert}>{tc('insert')}</Button>
    </>
  );
}

export function ContainerDialog({ dialog, onInsert, onClose }: InsertDialogProps) {
  const t = useTranslations('dialogs');
  const [preset, setPreset] = useState<number | null>(null);
  const [custom, setCustom] = useState<number[]>([50, 50]);

  const insert = () => {
    const cols = preset !== null ? COLUMN_PRESETS[preset]!.cols : custom.map((c) => c || 1);
    onInsert(createContainer(cols), dialog.target);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={t('addColumns')}
      footer={<Footer onClose={onClose} onInsert={insert} />}
    >
      <div className="mb-4 grid grid-cols-3 gap-2.5">
        {COLUMN_PRESETS.map((item, index) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={preset === index}
            onClick={() => setPreset(index)}
            className={cn(
              'flex aspect-[1.4] flex-col gap-1.5 rounded-[10px] border-2 border-border bg-card p-2.5 transition-colors hover:border-primary hover:bg-primary-soft',
              preset === index && 'border-primary bg-primary-soft',
            )}
          >
            <div className="flex flex-1 gap-1">
              {item.cols.map((col, i) => (
                <div key={i} className="rounded bg-primary-muted" style={{ flex: col }} />
              ))}
            </div>
            <span className="text-center text-[11px] font-medium text-secondary-foreground">
              {t(item.key)}
            </span>
          </button>
        ))}
      </div>
      <div className="border-t border-border pt-4">
        <FieldLabel>{t('customColumns')}</FieldLabel>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {custom.map((value, index) => (
            <div key={index} className="flex items-center gap-1 rounded-md bg-muted px-2 py-1">
              <input
                type="number"
                min={1}
                max={100}
                aria-label={`${t('customColumns')} ${index + 1}`}
                value={value}
                onFocus={() => setPreset(null)}
                onChange={(event) =>
                  setCustom((prev) =>
                    prev.map((c, i) => (i === index ? Number(event.target.value) : c)),
                  )
                }
                className="w-[50px] rounded border border-border-strong bg-card px-1.5 py-1 text-[13px] outline-none"
              />
              <span>%</span>
              {custom.length > 1 && (
                <button
                  type="button"
                  aria-label={t('customColumns')}
                  className="px-1 text-destructive"
                  onClick={() => setCustom((prev) => prev.filter((_, i) => i !== index))}
                >
                  x
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="w-full rounded-[10px] border border-dashed border-border-strong px-3 py-2 text-[13px] text-muted-foreground hover:border-inverse hover:text-foreground"
          onClick={() => {
            setPreset(null);
            setCustom((prev) => [...prev, 25]);
          }}
        >
          {t('addColumn')}
        </button>
      </div>
    </Modal>
  );
}

export function ButtonDialog({ dialog, onInsert, onClose }: InsertDialogProps) {
  const t = useTranslations('dialogs');
  const tb = useTranslations('blocks');
  const { state } = useEditor();
  const [text, setText] = useState(tb('defaultButton'));
  const [url, setUrl] = useState('');
  const insert = () => {
    onInsert(
      createButton(state.document.brandKit, { text: text || tb('button'), url }),
      dialog.target,
    );
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('addButton')}
      footer={<Footer onClose={onClose} onInsert={insert} />}
    >
      <FieldLabel htmlFor="btn-text">{t('buttonText')}</FieldLabel>
      <Input
        id="btn-text"
        autoFocus
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <FieldLabel htmlFor="btn-url">{t('linkUrl')}</FieldLabel>
      <Input
        id="btn-url"
        value={url}
        placeholder={t('linkPlaceholder')}
        onChange={(event) => setUrl(event.target.value)}
      />
    </Modal>
  );
}

export function ImageDialog({ dialog, onInsert, onClose }: InsertDialogProps) {
  const t = useTranslations('dialogs');
  const tb = useTranslations('blocks');
  const [src, setSrc] = useState('');
  const [alt, setAlt] = useState('');
  const [link, setLink] = useState('');
  const insert = () => {
    onInsert(createImage({ src, alt: alt || tb('image'), link }), dialog.target);
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('addImage')}
      footer={<Footer onClose={onClose} onInsert={insert} />}
    >
      <FieldLabel htmlFor="img-src">{t('imageUrl')}</FieldLabel>
      <Input
        id="img-src"
        autoFocus
        value={src}
        placeholder={t('imageUrlPlaceholder')}
        onChange={(event) => setSrc(event.target.value)}
      />
      <FieldLabel htmlFor="img-alt">{t('altText')}</FieldLabel>
      <Input
        id="img-alt"
        value={alt}
        placeholder={t('altPlaceholder')}
        onChange={(event) => setAlt(event.target.value)}
      />
      <FieldLabel htmlFor="img-link">{t('clickLink')}</FieldLabel>
      <Input
        id="img-link"
        value={link}
        placeholder={t('linkPlaceholder')}
        onChange={(event) => setLink(event.target.value)}
      />
    </Modal>
  );
}

export function VideoDialog({ dialog, onInsert, onClose }: InsertDialogProps) {
  const t = useTranslations('dialogs');
  const [url, setUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const insert = () => {
    onInsert(createVideo({ url, thumbnail }), dialog.target);
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('addVideo')}
      footer={<Footer onClose={onClose} onInsert={insert} />}
    >
      <FieldLabel htmlFor="vid-url">{t('videoUrl')}</FieldLabel>
      <Input
        id="vid-url"
        autoFocus
        value={url}
        placeholder={t('videoUrlPlaceholder')}
        onChange={(event) => setUrl(event.target.value)}
      />
      <FieldLabel htmlFor="vid-thumb">{t('thumbnailUrl')}</FieldLabel>
      <Input
        id="vid-thumb"
        value={thumbnail}
        placeholder={t('thumbnailPlaceholder')}
        onChange={(event) => setThumbnail(event.target.value)}
      />
      <FieldHelp>{t('videoHelp')}</FieldHelp>
    </Modal>
  );
}

export function SpacerDialog({ dialog, onInsert, onClose }: InsertDialogProps) {
  const t = useTranslations('dialogs');
  const [height, setHeight] = useState(40);
  const insert = () => {
    onInsert(createSpacer(height), dialog.target);
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('addSpacer')}
      footer={<Footer onClose={onClose} onInsert={insert} />}
    >
      <FieldLabel htmlFor="spacer-range">{t('heightPx')}</FieldLabel>
      <div className="flex items-center gap-3">
        <input
          id="spacer-range"
          type="range"
          min={SPACER_MIN}
          max={SPACER_MAX}
          value={height}
          className="flex-1 accent-primary"
          onChange={(event) => setHeight(Number(event.target.value))}
        />
        <Input
          type="number"
          className="w-[70px]"
          aria-label={t('heightPx')}
          min={SPACER_MIN}
          max={SPACER_MAX}
          value={height}
          onChange={(event) => setHeight(Number(event.target.value) || SPACER_MIN)}
        />
      </div>
    </Modal>
  );
}

export function HtmlDialog({ dialog, onInsert, onClose }: InsertDialogProps) {
  const t = useTranslations('dialogs');
  const [code, setCode] = useState('');
  const insert = () => {
    onInsert(createHtml(code), dialog.target);
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('addHtml')}
      footer={<Footer onClose={onClose} onInsert={insert} />}
    >
      <FieldLabel htmlFor="html-code">{t('htmlContent')}</FieldLabel>
      <Textarea
        id="html-code"
        autoFocus
        rows={8}
        className="font-mono"
        value={code}
        placeholder={t('htmlPlaceholder')}
        onChange={(event) => setCode(event.target.value)}
      />
      <FieldHelp>{t('htmlHelp')}</FieldHelp>
    </Modal>
  );
}
