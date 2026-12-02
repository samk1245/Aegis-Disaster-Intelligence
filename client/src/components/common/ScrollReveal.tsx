import React from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  yOffset?: number;
  xOffset?: number;
  direction?: 'up' | 'left' | 'right';
  scaleFrom?: number;
  threshold?: number;
  as?: 'div' | 'section' | 'article';
}

/**
 * Unified GPU-composited scroll reveal wrapper backed by IntersectionObserver.
 * - Smoothly animates opacity, directional translation, and subtle scale (0.98 -> 1).
 * - Uses cubic-bezier(0.16, 1, 0.3, 1) and respects prefers-reduced-motion.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  durationMs = 620,
  yOffset = 24,
  xOffset = 32,
  direction = 'up',
  scaleFrom = 0.98,
  threshold = 0.04,
  as = 'div',
}) => {
  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold,
  });

  const Component = as;
  const clampedDelay = Math.min(delayMs, 360);

  const initialTransform =
    direction === 'left'
      ? `translate3d(-${xOffset}px, 0, 0) scale(${scaleFrom})`
      : direction === 'right'
      ? `translate3d(${xOffset}px, 0, 0) scale(${scaleFrom})`
      : `translate3d(0, ${yOffset}px, 0) scale(${scaleFrom})`;

  return (
    <Component
      ref={ref as React.RefObject<HTMLDivElement>}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transitionProperty: 'opacity, transform',
              transitionDuration: `${durationMs}ms`,
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transitionDelay: isVisible ? `${clampedDelay}ms` : '0ms',
              transform: isVisible
                ? 'translate3d(0, 0, 0) scale(1)'
                : initialTransform,
              opacity: isVisible ? 1 : 0,
            }
      }
      className={className}
    >
      {children}
    </Component>
  );
};
