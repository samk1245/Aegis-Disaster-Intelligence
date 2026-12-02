import type { Transition, Variants } from 'motion/react';

/**
 * AEGIS Motion System (motion/react)
 * - Compositor-only properties (transform, opacity) for silky 60fps rendering.
 * - Expo-out deceleration: cubic-bezier(0.16, 1, 0.3, 1) for crisp settle.
 * - Snappy exits so operators are never slowed down.
 */
export const AEGIS_EASE_CSS = 'cubic-bezier(0.16, 1, 0.3, 1)';

export const MOTION_DURATIONS = {
  micro: 0.14,
  fast: 0.22,
  base: 0.32,
  reveal: 0.65,
  revealSlow: 0.8,
  meter: 0.55,
  exitFast: 0.1,
  exitBase: 0.14,
} as const;

export const MOTION_EASE = {
  tactical: [0.16, 1, 0.3, 1] as const,
  editorial: [0.16, 1, 0.3, 1] as const,
  exit: [0.32, 0, 0.67, 0] as const,
} as const;

export const MOTION_SPRINGS: Record<'reticle' | 'panel' | 'toggle', Transition> = {
  reticle: {
    type: 'spring',
    stiffness: 520,
    damping: 38,
    mass: 0.65,
  },
  panel: {
    type: 'spring',
    stiffness: 440,
    damping: 35,
    mass: 0.78,
  },
  toggle: {
    type: 'spring',
    stiffness: 580,
    damping: 34,
    mass: 0.5,
  },
};

export const viewTransitionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.26,
      ease: MOTION_EASE.tactical,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.14,
      ease: MOTION_EASE.exit,
    },
  },
};

export const tacticalGridVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const tacticalItemVariants: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.52,
      ease: MOTION_EASE.tactical,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_DURATIONS.exitFast,
      ease: MOTION_EASE.exit,
    },
  },
};

export const feedRowVariants: Variants = {
  initial: { opacity: 0, x: -6 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASE.tactical,
    },
  },
  exit: {
    opacity: 0,
    x: 4,
    transition: {
      duration: MOTION_DURATIONS.exitFast,
      ease: MOTION_EASE.exit,
    },
  },
};

export const alertBannerVariants: Variants = {
  initial: { opacity: 0, y: -6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      ease: MOTION_EASE.tactical,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: MOTION_DURATIONS.exitFast,
      ease: MOTION_EASE.exit,
    },
  },
};

export const hudSwapVariants: Variants = {
  initial: { opacity: 0, y: 4 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASE.tactical,
    },
  },
  exit: {
    opacity: 0,
    y: -3,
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
    transition: { duration: MOTION_DURATIONS.fast, ease: MOTION_EASE.tactical },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATIONS.exitFast, ease: MOTION_EASE.exit },
  },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, scale: 0.98, y: 12 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_SPRINGS.panel,
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    y: 6,
    transition: { duration: MOTION_DURATIONS.exitBase, ease: MOTION_EASE.exit },
  },
};

export const toastVariants: Variants = {
  initial: { opacity: 0, x: 24, scale: 0.96 },
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: MOTION_SPRINGS.reticle,
  },
  exit: {
    opacity: 0,
    x: 20,
    scale: 0.97,
    transition: { duration: MOTION_DURATIONS.exitFast, ease: MOTION_EASE.exit },
  },
};

export const chatMessageVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.tactical,
    },
  },
};
