"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useMotionAllowed } from "./useMedia";

export function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const allowed = useMotionAllowed();

  if (allowed !== null && (!allowed || reduced)) return <div>{children}</div>;

  return (
    <motion.div
      className="section-reveal"
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }} viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
