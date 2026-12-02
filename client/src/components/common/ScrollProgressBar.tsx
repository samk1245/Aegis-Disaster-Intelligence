import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

interface ScrollProgressBarProps {
  className?: string;
}

/**
 * Ultra-lightweight GPU-composited scroll progress indicator (scaleX transform only).
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({ className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`fixed top-0 left-0 right-0 h-[2px] origin-left z-[80] bg-gradient-to-r from-[#5ED29C] via-[#9AF0C5] to-[#53D9D0] pointer-events-none ${className}`}
    />
  );
};
