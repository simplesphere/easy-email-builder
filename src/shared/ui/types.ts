import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  tooltipSide?: 'bottom' | 'right';
  size?: 'sm' | 'md';
  active?: boolean;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  suffix?: string;
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: ReadonlyArray<SelectOption>;
  onValueChange: (value: string) => void;
}

export interface ColorFieldProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  ariaLabel?: string;
}

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export interface SegmentedProps<T extends string> {
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export interface TabItem<T extends string> {
  value: T;
  label: string;
}

export interface TabsProps<T extends string> {
  value: T;
  items: ReadonlyArray<TabItem<T>>;
  onChange: (value: T) => void;
  variant?: 'underline' | 'pill';
  className?: string;
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'md' | 'lg';
  children: ReactNode;
  footer?: ReactNode;
}

export interface PopoverProps {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  side: 'right' | 'below';
  title: ReactNode;
  children: ReactNode;
}

export interface ToastItem {
  id: number;
  message: string;
  icon?: ReactNode;
  leaving?: boolean;
}

export interface ToastContextValue {
  toast: (message: string, icon?: ReactNode) => void;
}

export interface FieldProps {
  label?: string;
  help?: string;
  children: ReactNode;
  stacked?: boolean;
  htmlFor?: string;
}

export interface SectionProps {
  title?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export interface TooltipState {
  text: string;
  left: number;
  top: number;
  side: 'bottom' | 'right';
}
