import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { formatCompactNumber } from '../../utils/disasterUtils';
import { MOTION_EASE } from '../../utils/motionTokens';

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  compact?: boolean;
  duration?: number;
  startRatio?: number;
  className?: string;
}

/**
 * Viewport-triggered count-up numeric display.
 * - Waits until the metric enters view before counting up.
 * - Animates smoothly on subsequent live target updates.
 * - Immediately displays target value when prefers-reduced-motion is active.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  compact = false,
  duration = 0.75,
  startRatio = 0.35,
  className = '',
}) => {
  const { ref, isVisible, prefersReducedMotion } = useScrollReveal<HTMLSpanElement>({
    threshold: 0.1,
  });

  const initialValue = prefersReducedMotion ? value : Number((value * startRatio).toFixed(decimals));
  const currentRef = useRef<number>(initialValue);
  const [display, setDisplay] = useState<number>(initialValue);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    if (!isVisible) return;

    const from = currentRef.current;
    const controls = animate(from, value, {
      duration,
      ease: MOTION_EASE.tactical,
      onUpdate: (latest) => {
        const next = decimals > 0 ? Number(latest.toFixed(decimals)) : Math.round(latest);
        currentRef.current = next;
        setDisplay(next);
      },
      onComplete: () => {
        currentRef.current = value;
        setDisplay(value);
      },
    });

    return () => {
      controls.stop();
    };
  }, [value, isVisible, prefersReducedMotion, decimals, duration]);

  const formatted = compact
    ? formatCompactNumber(display)
    : decimals > 0
    ? display.toFixed(decimals)
    : display.toLocaleString();

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
