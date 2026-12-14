"use client";

import { motion, useReducedMotion } from "motion/react";
import { APP_URL } from "@/lib/links";
import { FADE, RISE, STAGGER } from "@/lib/motion";
import { PressLink } from "./PressLink";

export function Hero() {
  const reduce = useReducedMotion();
  const item = reduce ? FADE : RISE;
  return (
    <motion.section
      variants={STAGGER}
      initial="initial"
      animate="animate"
      aria-labelledby="hero-title"
      className="mx-auto flex w-full max-w-5xl flex-col items-start gap-8 px-gutter py-24 sm:py-32"
    >
      <motion.h1 id="hero-title" variants={item} className="max-w-[14ch] text-display font-bold">
        Visual review for{" "}
        <span className="rounded-[0.2em] bg-highlight px-[0.12em] box-decoration-clone">
          websites
        </span>{" "}
        and images.
      </motion.h1>
      <motion.p variants={item} className="max-w-[38ch] text-lede text-ink-2">
        Drop a pin anywhere, leave a comment, and resolve it when it&apos;s done.
      </motion.p>
      <motion.div variants={item}>
        <PressLink href={APP_URL}>Open Squint</PressLink>
      </motion.div>
    </motion.section>
  );
}
