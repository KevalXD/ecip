import type { Variants, Transition } from "framer-motion";

/** Shared easing curve — confident, no bounce. Matches --ease-out-expo token. */
export const EASE_OUT_EXPO: Transition["ease"] = [0.16, 1, 0.3, 1];

export const DURATION = {
  fast: 0.12,
  base: 0.22,
  slow: 0.42,
} as const;

/** Simple fade + rise entrance for a single element. */
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.base, ease: EASE_OUT_EXPO },
  },
};

/** Parent container: staggers any direct children using fadeInUp. */
export const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggerItem: Variants = fadeInUp;

/** Route-level page transition — used by PageTransition wrapper. */
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: DURATION.fast, ease: EASE_OUT_EXPO },
  },
};

/** Hover/tap interaction for pressable surfaces (cards, buttons). */
export const hoverLift = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -2,
    scale: 1.005,
    transition: { duration: DURATION.fast, ease: EASE_OUT_EXPO },
  },
  tap: { scale: 0.985, transition: { duration: 0.08 } },
};

/** Subtle scale-in for modals, popovers, dropdowns. */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.base, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: { duration: DURATION.fast, ease: EASE_OUT_EXPO },
  },
};
