// @ts-nocheck
import { motion } from 'framer-motion';
import { useRef, useState } from 'react';

/**
 * Validated Magnetic Button Component
 * Adds a "magnetic" effect where the button follows the cursor slightly.
 */
export const MagneticButton = ({
  children,
  className = '',
  onClick,
}: {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly onClick?: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const { height, width, left, top } = rect;
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.2, y: middleY * 0.2 }); // Magnitude of attraction
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  const { x, y } = position;
  return (
    <motion.div
      ref={ref}
      style={{ position: 'relative' }}
      animate={{ x, y }}
      transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
};
