import { cn } from '@shared/lib/cn';
import type { TabsProps } from './types';

export function Tabs<T extends string>({
  value,
  items,
  onChange,
  variant = 'underline',
  className,
}: TabsProps<T>) {
  if (variant === 'pill') {
    return (
      <div role="tablist" className={cn('flex gap-0.5 rounded-lg bg-muted p-[3px]', className)}>
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={item.value === value}
            onClick={() => onChange(item.value)}
            className={cn(
              'flex-1 rounded-[5px] px-1 py-1.5 text-xs text-muted-foreground',
              item.value === value && 'bg-card text-foreground shadow-sm',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div role="tablist" className={cn('flex border-b border-muted', className)}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={item.value === value}
          onClick={() => onChange(item.value)}
          className={cn(
            '-mb-px mr-5 border-b-2 border-transparent py-2.5 text-[13px] font-medium text-subtle-foreground hover:text-secondary-foreground',
            item.value === value && 'border-inverse text-foreground',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
