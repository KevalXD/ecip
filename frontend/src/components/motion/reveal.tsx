"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fadeInUp } from "./variants";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Re-trigger every time the element scrolls into view instead of once. */
  repeat?: boolean;
};

/**
 * Fades and lifts children into place on mount / scroll-into-view.
 * The default building block for entrance motion across the app.
 */
export function Reveal({ children, className, delay = 0, repeat = false }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: !repeat, margin: "-80px" }}
      variants={fadeInUp}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}
