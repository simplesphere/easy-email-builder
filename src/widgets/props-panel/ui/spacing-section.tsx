import { useState } from 'react';
import { Link2, Unlink2 } from 'lucide-react';
import { useTranslations } from '@shared/lib/i18n';
import { Section } from '@shared/ui';
import { cn } from '@shared/lib/cn';
import type { BoxInputsProps, SpacingSectionProps, SpacingSide } from '../model/types';

const SIDES: ReadonlyArray<SpacingSide> = ['top', 'right', 'bottom', 'left'];

const sidePosition: Record<SpacingSide, string> = {
  top: 'top-1.5 left-1/2 -translate-x-1/2',
  bottom: 'bottom-1.5 left-1/2 -translate-x-1/2',
  left: 'left-1.5 top-1/2 -translate-y-1/2',
  right: 'right-1.5 top-1/2 -translate-y-1/2',
};

function BoxInputs({ spacing, label, tone, onChange }: BoxInputsProps) {
  return (
    <>
      {SIDES.map((side) => (
        <input
          key={side}
          inputMode="numeric"
          aria-label={`${label} ${side}`}
          className={cn(
            'absolute w-9 rounded-md border border-transparent bg-transparent py-0.5 text-center text-[11px] font-medium outline-none hover:border-border hover:bg-card focus:border-primary focus:bg-card',
            tone === 'margin' ? 'text-muted-foreground' : 'text-foreground',
            sidePosition[side],
          )}
          value={spacing[side]}
          onChange={(event) => onChange(side, Number(event.target.value) || 0)}
        />
      ))}
    </>
  );
}

/**
 * Box-model editor: a dashed outer box for margin and a solid inner box for
 * padding. The centre toggle links the padding sides so one edit sets all four.
 */
export function SpacingSection({ block, update }: SpacingSectionProps) {
  const t = useTranslations('props');
  const [linked, setLinked] = useState(false);
  const setMargin = (side: SpacingSide, value: number) =>
    update({ margin: { ...block.margin, [side]: value } });
  const setPadding = (side: SpacingSide, value: number) =>
    update({
      padding: linked
        ? { top: value, right: value, bottom: value, left: value }
        : { ...block.padding, [side]: value },
    });
  const LinkIcon = linked ? Link2 : Unlink2;

  return (
    <Section title={t('spacing')}>
      <div className="relative rounded-lg border border-dashed border-border-strong px-11 py-8">
        <span className="absolute top-1.5 left-2 text-[9px] font-semibold tracking-wider text-subtle-foreground uppercase">
          {t('margin')}
        </span>
        <BoxInputs spacing={block.margin} label={t('margin')} tone="margin" onChange={setMargin} />
        <div className="relative rounded-md border-[1.5px] border-info bg-info-soft px-11 py-8">
          <span className="absolute top-1.5 left-2 text-[9px] font-semibold tracking-wider text-info uppercase">
            {t('padding')}
          </span>
          <BoxInputs
            spacing={block.padding}
            label={t('padding')}
            tone="padding"
            onChange={setPadding}
          />
          <button
            type="button"
            aria-pressed={linked}
            aria-label={t('linkPadding')}
            data-tooltip={t('linkPadding')}
            onClick={() => setLinked((value) => !value)}
            className={cn(
              'mx-auto flex h-7 w-12 items-center justify-center rounded-md transition-colors',
              linked
                ? 'bg-info text-info-foreground'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            <LinkIcon size={14} />
          </button>
        </div>
      </div>
    </Section>
  );
}
