import { useTranslations } from '@shared/lib/i18n';
import { Section } from '@shared/ui';
import { cn } from '@shared/lib/cn';
import type { BoxSpacing } from '@features/editor';
import type { SpacingSectionProps, SpacingSide } from '../model/types';

const SIDES: ReadonlyArray<SpacingSide> = ['top', 'right', 'bottom', 'left'];

const sidePosition: Record<SpacingSide, string> = {
  top: 'top-1 left-1/2 -translate-x-1/2',
  bottom: 'bottom-1 left-1/2 -translate-x-1/2',
  left: 'left-1 top-1/2 -translate-y-1/2',
  right: 'right-1 top-1/2 -translate-y-1/2',
};

function BoxInputs({
  spacing,
  label,
  onChange,
}: {
  spacing: BoxSpacing;
  label: string;
  onChange: (side: SpacingSide, value: number) => void;
}) {
  return (
    <>
      {SIDES.map((side) => (
        <input
          key={side}
          aria-label={`${label} ${side}`}
          className={cn(
            'absolute w-9 rounded border border-transparent bg-transparent py-0.5 text-center text-[11px] text-secondary-foreground outline-none hover:border-border hover:bg-card focus:border-ring focus:bg-card',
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
 * Box-model visualiser with editable margin and padding values on each side.
 */
export function SpacingSection({ block, update }: SpacingSectionProps) {
  const t = useTranslations('props');
  const setSide = (key: 'margin' | 'padding') => (side: SpacingSide, value: number) =>
    update({ [key]: { ...block[key], [side]: value } });

  return (
    <Section title={t('spacing')}>
      <div className="relative my-1 rounded-[10px] bg-subtle p-9">
        <div className="relative rounded-lg border border-dashed border-border-strong bg-card p-7">
          <span className="absolute top-1.5 left-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t('margin')}
          </span>
          <BoxInputs spacing={block.margin} label={t('margin')} onChange={setSide('margin')} />
          <div className="relative rounded-md border border-dashed border-primary-muted bg-primary-soft p-[18px]">
            <span className="absolute top-1.5 left-3 text-[10px] font-semibold tracking-wider text-primary uppercase">
              {t('padding')}
            </span>
            <BoxInputs spacing={block.padding} label={t('padding')} onChange={setSide('padding')} />
            <div className="rounded border border-border bg-card p-2 text-center text-[11px] font-medium text-muted-foreground">
              {t('contentTitle')}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
