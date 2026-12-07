// BorderTrail.tsx
"use client";

// Based on Border Trail from Motion Primitives (https://motion-primitives.com/docs/border-trail), MIT License, Copyright (c) 2024 ibelick. Modified by Codearia. Full license: src/frontend-lib/sources/motion-primitives/LICENSE

import type React from 'react';
import { motion, type Transition } from 'framer-motion';
import { cn } from '@/lib/utils';

export type BorderTrailProps = {
  className?: string;
  size?: number;
  /** Seconds per lap; used when no custom transition is passed (Codearia addition). */
  duration?: number;
  /** Colour of the bright head of the trail (Codearia addition). */
  color?: string;
  /** Colour the trail fades through behind the head (Codearia addition). */
  tailColor?: string;
  transition?: Transition;
  onAnimationComplete?: () => void;
  style?: React.CSSProperties;
};

export function BorderTrail({
  className,
  size = 60,
  duration = 5,
  color = '#ffffff',
  tailColor = '#a3a3a3',
  transition,
  onAnimationComplete,
  style,
}: BorderTrailProps) {
  const defaultTransition: Transition = {
    repeat: Infinity,
    duration,
    ease: 'linear',
  };

  return (
    <div
      className='pointer-events-none absolute inset-0 z-10 rounded-[inherit]'
      style={{
        padding: '2.5px',
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        maskComposite: 'exclude',
      }}
    >
      <motion.div
        className={cn('absolute aspect-square', className)}
        style={{
          width: size,
          background: `radial-gradient(circle, ${color} 0%, ${tailColor} 55%, transparent 80%)`,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          ...style,
        }}
        animate={{
          offsetDistance: ['0%', '100%'],
        }}
        transition={transition || defaultTransition}
        onAnimationComplete={onAnimationComplete}
      />
    </div>
  );
}
