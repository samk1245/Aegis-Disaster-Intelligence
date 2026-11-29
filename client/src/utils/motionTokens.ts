import type { Transition, Variants } from 'motion/react';

/**
 * AGEIS Tactical Command Center Motion System (motion/react)
 * - Strictly compositor-only properties (transform, opacity) for zero-paint jank.
 * - Expo-out deceleration for crisp instrumentation settle without SaaS bounce.
 * - Snappy exits (~90-140ms) so emergency operators are never gated by UI lag.
 */
export const MOTION_DURATIONS = {
  micro: 0.12,
  fast: 0.16,
  base: 0.22,
  meter: 0.42,
  exitFast: 0.09,
  exitBase: 0.13,
} as const;

export const MOTION_EASE = {
  /** Authoritative expo deceleration — quick initial lock, steady settle */
  tactical: [0.19, 1, 0.22, 1] as const,
  /** Clean linear-out exit so departing views get out of the way immediately */
  exit: [0.32, 0, 0.67, 0] as const,
} as const;

export const MOTION_SPRINGS: Record<'reticle' | 'panel' | 'toggle', Transition> = {
  /** Shared layoutId rail/pill lock-on */
  reticle: {
    type: 'spring',
    stiffness: 540,
    damping: 40,
    mass: 0.65,
  },
  /** Modal & focused briefing panel emergence */
  panel: {
    type: 'spring',
    stiffness: 460,
    damping: 36,
    mass: 0.78,
  },
  /** Tactile hardware-style switch thumb */
  toggle: {
    type: 'spring',
    stiffness: 600,
    damping: 34,
    mass: 0.5,
  },
};

/** Instantaneous command module tab cross-dissolve */
export const viewTransitionVariants: Variants = {
  initial: { opacity: 0, y: 4 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.tactical,
    },
  },
  exit: {
    opacity: 0,
    y: -3,
    transition: {
      duration: MOTION_DURATIONS.exitBase,
      ease: MOTION_EASE.exit,
    },
  },
};

/** Restrained container stagger for short tactical card grids */
export const tacticalGridVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.01,
    },
  },
};

/** Clean instrumentation card arrival — no overshoot, no scale squash */
export const tacticalItemVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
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

/** Telemetry stream row arrival */
export const feedRowVariants: Variants = {
  initial: { opacity: 0, x: -5 },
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

/** Top emergency bulletin / alert strip entrance */
export const alertBannerVariants: Variants = {
  initial: { opacity: 0, y: -5 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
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

/** Compact HUD readout swap (map target lock, telemetry probe, etc.) */
export const hudSwapVariants: Variants = {
  initial: { opacity: 0, y: 3 },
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
    y: -2,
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
  initial: { opacity: 0, scale: 0.985, y: 8 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_SPRINGS.panel,
  },
  exit: {
    opacity: 0,
    scale: 0.99,
    y: 4,
    transition: { duration: MOTION_DURATIONS.exitBase, ease: MOTION_EASE.exit },
  },
};

export const toastVariants: Variants = {
  initial: { opacity: 0, y: -8, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: MOTION_SPRINGS.reticle,
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: MOTION_DURATIONS.exitFast, ease: MOTION_EASE.exit },
  },
};

export const chatMessageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASE.tactical,
    },
  },
};
