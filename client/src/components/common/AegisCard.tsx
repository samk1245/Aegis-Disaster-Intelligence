import React from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

interface AegisCardProps {
  children: React.ReactNode;
  variant?: 'default' | 'featured' | 'subtle';
  interactive?: boolean;
  reveal?: boolean;
  revealDelayMs?: number;
  className?: string;
  onClick?: () => void;
}

/**
 * Standardized AEGIS card surface.
 * - Renders a single root container so CSS Grid col-span-* classes always apply cleanly.
 * - Dark emerald-slate surface (#0D1412) with subtle vertical tonal lift.
 * - Thin 10% opacity border with smooth brightening & 4px hover lift when interactive.
 * - Optional IntersectionObserver scroll-reveal built directly onto the root element.
 */
export const AegisCard: React.FC<AegisCardProps> = ({
  children,
  variant = 'default',
  interactive = false,
  reveal = false,
  revealDelayMs = 0,
  className = '',
  onClick,
}) => {
  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLDivElement>({
    threshold: 0.04,
  });

  const baseClass =
    variant === 'featured'
      ? 'aegis-card aegis-card-featured'
      : variant === 'subtle'
      ? 'aegis-well'
      : 'aegis-card';

  const interactiveClass = interactive ? 'aegis-card-interactive' : '';
  const clampedDelay = Math.min(revealDelayMs, 360);

  const revealStyle: React.CSSProperties | undefined =
    reveal && !prefersReducedMotion
      ? {
          transitionProperty:
            'opacity, transform, border-color, background-color, box-shadow',
          transitionDuration: '620ms, 620ms, 320ms, 320ms, 360ms',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          transitionDelay: isVisible ? `${clampedDelay}ms, ${clampedDelay}ms, 0ms, 0ms, 0ms` : '0ms',
          transform: isVisible
            ? undefined
            : 'translate3d(0, 24px, 0) scale(0.98)',
          opacity: isVisible ? 1 : 0,
        }
      : undefined;

  return (
    <div
      ref={reveal ? ref : undefined}
      style={revealStyle}
      onClick={onClick}
      className={`${baseClass} ${interactiveClass} ${className}`}
    >
      {children}
    </div>
  );
};
