"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { PRESS, SPRING } from "@/lib/motion";

type Props = { href: string; children: ReactNode; variant?: "primary" | "quiet" };

const STYLES = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  quiet: "bg-card text-ink ring-1 ring-line hover:ring-ink-2/30",
} as const;

/** A pill link with the shared press feedback. Links never disable, so there's no disabled state. */
export function PressLink({ href, children, variant = "primary" }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={href}
      whileHover={reduce ? undefined : PRESS.hover}
      whileTap={reduce ? undefined : PRESS.tap}
      transition={SPRING}
      className={`inline-flex min-h-11 items-center justify-center rounded-pill px-6 text-base font-semibold transition-colors ${STYLES[variant]}`}
    >
      {children}
    </motion.a>
  );
}
