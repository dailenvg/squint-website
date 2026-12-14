"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { FADE, PAGE } from "@/lib/motion";

/** Every page enters with the shared page transition (a fade alone with reduced motion). */
export default function Template({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div variants={reduce ? FADE : PAGE} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}
