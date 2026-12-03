import React from 'react';
import { Loader2 } from 'lucide-react';

export type AegisButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type AegisButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface AegisButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AegisButtonVariant;
  size?: AegisButtonSize;
  pill?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const SIZE_CLASSES: Record<AegisButtonSize, string> = {
  xs: 'px-2.5 py-1.5 text-[11px]',
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-4 py-2.5 text-xs',
  lg: 'px-6 py-3 text-xs',
};

const VARIANT_CLASSES: Record<AegisButtonVariant, string> = {
  primary: 'aegis-btn-primary',
  secondary: 'aegis-btn-secondary',
  ghost: 'aegis-btn-ghost',
  danger:
    'inline-flex items-center justify-center gap-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/35 hover:border-rose-400/55 font-medium transition-all duration-200',
};

export const AegisButton: React.FC<AegisButtonProps> = ({
  variant = 'secondary',
  size = 'sm',
  pill = false,
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const radiusClass = pill ? 'rounded-full' : 'rounded-xl';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${radiusClass} cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
};
