import type { Transition, Variants } from "motion/react";

/** Shared motion tokens: import these, never inline durations or easings. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  micro: 0.2,
  component: 0.32,
  page: 0.45,
} as const;

export const SPRING: Transition = { type: "spring", stiffness: 260, damping: 28 };

export const PAGE: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.page, ease: EASE_OUT } },
  exit: { opacity: 0, y: -8, transition: { duration: DURATION.component, ease: EASE_OUT } },
};

export const STAGGER: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const RISE: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.component, ease: EASE_OUT } },
};

/** Reduced motion: the same states, opacity only. */
export const FADE: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION.micro } },
  exit: { opacity: 0, transition: { duration: DURATION.micro } },
};

export const PRESS = { hover: { scale: 1.03 }, tap: { scale: 0.97 } } as const;
