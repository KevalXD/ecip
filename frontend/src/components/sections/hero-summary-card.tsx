"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { staggerContainer, staggerItem } from "@/components/motion/variants";

const EVENTS = [
  { time: "Jun 12", label: "Design review requested security sign-off" },
  { time: "Jun 14", label: "SEC-4471 opened, blocking rollout" },
  { time: "Jun 20", label: "Vendor contract terms conflict identified" },
];

export function HeroSummaryCard() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="w-full max-w-[420px] rounded-lg border border-border bg-surface shadow-md"
    >
      <motion.div variants={staggerItem} className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-label">Executive Summary</span>
        <Badge variant="accent" dot>
          92% confidence
        </Badge>
      </motion.div>

      <motion.div variants={staggerItem} className="px-4 py-3.5 border-b border-border">
        <p className="text-body-sm text-fg-secondary leading-relaxed">
          The SSO rollout is blocked pending security approval; vendor contract
          terms should be reconciled before proceeding.
        </p>
      </motion.div>

      <div className="px-4 py-3.5 flex flex-col gap-3">
        {EVENTS.map((event) => (
          <motion.div key={event.time} variants={staggerItem} className="flex items-start gap-3">
            <span className="mt-1 size-1.5 shrink-0 rounded-full bg-accent" />
            <div className="flex flex-1 items-baseline justify-between gap-3 min-w-0">
              <span className="text-body-sm text-fg truncate">{event.label}</span>
              <span className="text-mono text-[11px] text-fg-tertiary shrink-0">{event.time}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div variants={staggerItem} className="flex items-center justify-between border-t border-border px-4 py-3">
        <span className="text-caption">Traced to 3 sources</span>
        <ConfidenceBar value={92} />
      </motion.div>
    </motion.div>
  );
}
