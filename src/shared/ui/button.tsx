import { cn } from '@shared/lib/cn';
import type { ButtonProps, ButtonVariant, IconButtonProps } from './types';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-border',
  danger: 'bg-destructive-soft text-destructive hover:bg-destructive/20',
  ghost: 'bg-transparent text-secondary-foreground hover:bg-muted',
};

export function Button({ variant = 'primary', icon, className, children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40',
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  tooltipSide = 'bottom',
  size = 'md',
  active = false,
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      data-tooltip={label}
      data-tooltip-side={tooltipSide}
      className={cn(
        'inline-flex items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent',
        size === 'md' ? 'h-9 w-9' : 'h-7 w-7 rounded-md',
        active && 'bg-primary-soft text-primary',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
