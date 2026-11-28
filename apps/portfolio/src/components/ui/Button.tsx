import { motion } from 'framer-motion';
import { type ComponentProps, forwardRef } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonSharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
};

type MotionButtonProps = Omit<
  ComponentProps<typeof motion.button>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | keyof ButtonSharedProps | 'ref'
>;

type MotionAnchorProps = Omit<
  ComponentProps<typeof motion.a>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | keyof ButtonSharedProps | 'ref' | 'href'
>;

type ButtonElementProps = ButtonSharedProps & MotionButtonProps & { href?: undefined };
type LinkElementProps = ButtonSharedProps & MotionAnchorProps & { href: string };
type ButtonProps = ButtonElementProps | LinkElementProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  accent: 'btn-accent',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
};

export const Button = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(function ButtonComponent(props, ref) {
  if ('href' in props && typeof props.href === 'string') {
    const linkProps = props as LinkElementProps;
    const {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      href,
      target,
      rel,
      ...anchorProps
    } = linkProps;

    return (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        className={cn('btn', variantStyles[variant], sizeStyles[size], className)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        {...anchorProps}
        aria-disabled={disabled || isLoading}
        style={{
          pointerEvents: disabled || isLoading ? 'none' : 'auto',
          opacity: disabled || isLoading ? 0.5 : 1,
        }}
      >
        {isLoading && (
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!isLoading && leftIcon && leftIcon}
        {children}
        {!isLoading && rightIcon && rightIcon}
      </motion.a>
    );
  }

  const {
    className,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    children,
    disabled,
      type = 'button' as const,
    ...buttonProps
  } = props;

  return (
    <motion.button
      type={type}
      ref={ref as React.Ref<HTMLButtonElement>}
      disabled={disabled || isLoading}
      className={cn('btn', variantStyles[variant], sizeStyles[size], className)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...buttonProps}
    >
      {isLoading && (
        <svg
          className="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {!isLoading && leftIcon && leftIcon}
      {children}
      {!isLoading && rightIcon && rightIcon}
    </motion.button>
  );
});

Button.displayName = 'Button';
