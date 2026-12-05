import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const variantStyles = {
  primary: 'bg-[#3B82C4] hover:bg-[#4A95D8] text-white',
  secondary: 'bg-[#252830] hover:bg-[#2A2D35] text-[#E4E6EB]',
  danger: 'bg-[#DC4C3E]/20 hover:bg-[#DC4C3E]/30 text-[#DC4C3E]',
  ghost: 'bg-transparent hover:bg-[#252830] text-[#8B8FA8] hover:text-[#E4E6EB]',
};

const sizeStyles = {
  sm: 'px-2.5 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        <span className="flex items-center justify-center gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
          {children}
        </span>
      </button>
    );
  }
);
Button.displayName = 'Button';
