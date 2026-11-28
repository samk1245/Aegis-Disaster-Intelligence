import type { Variants } from 'framer-motion';

/**
 * MotionSites-inspired Tactical Command Center Motion Tokens
 * - Strictly compositor-only (transform + opacity) for 60/120fps zero-jank rendering.
 * - Collapsed timing tokens with snappy ~75% exit durations.
 * - Calibrated quintic deceleration for authoritative EOC responsiveness.
 */
export const MOTION_DURATIONS = {
  fast: 0.16,
  base: 0.28,
  slow: 0.44,
  exitFast: 0.12,
  exitBase: 0.21,
} as const;

export const MOTION_EASE = {
  enter: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const MOTION_SPRINGS = {
  tactical: {
    type: 'spring' as const,
    stiffness: 420,
    damping: 34,
    mass: 0.8,
  },
  navIndicator: {
    type: 'spring' as const,
    stiffness: 480,
    damping: 38,
  },
} as const;

export const tabContentVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.enter,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: MOTION_DURATIONS.exitBase,
      ease: MOTION_EASE.exit,
    },
  },
};

export const staggerGridVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.03,
    },
  },
};

export const staggerCardVariants: Variants = {
  initial: { opacity: 0, y: 12, scale: 0.985 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.enter,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: {
      duration: MOTION_DURATIONS.exitFast,
      ease: MOTION_EASE.exit,
    },
  },
};

export const bannerSlideVariants: Variants = {
  initial: { opacity: 0, y: -8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.enter,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: MOTION_DURATIONS.exitFast,
      ease: MOTION_EASE.exit,
    },
  },
};

export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.enter },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATIONS.exitFast, ease: MOTION_EASE.exit },
  },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, scale: 0.96, y: 14 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_SPRINGS.tactical,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: { duration: MOTION_DURATIONS.exitBase, ease: MOTION_EASE.exit },
  },
};

export const toastVariants: Variants = {
  initial: { opacity: 0, y: -12, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: MOTION_SPRINGS.tactical,
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.96,
    transition: { duration: MOTION_DURATIONS.exitFast, ease: MOTION_EASE.exit },
  },
};

export const chatMessageVariants: Variants = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.enter,
    },
  },
};
